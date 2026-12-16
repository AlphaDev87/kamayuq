mod context;
mod dispatch;
mod gemini_schema;
mod stream;

use std::{
  collections::HashMap,
  sync::{Arc, RwLock},
  time::Duration,
};

pub(in crate::runtime::backend_runtime) use dispatch::{protocol as executable_protocol, provider as backend_provider};
use gcp_auth::TokenProvider;
use sha2::{Digest, Sha256};
use tokio::sync::OnceCell;
use zeroize::Zeroizing;

use super::{BackendRuntime, RuntimeError, RuntimeResult, to_napi_error};
use crate::{
  llm::{
    CopilotExecuteInput, CopilotRouteCheckInput,
    prompt_catalog::{BuiltInManagedTarget, BuiltInRouteOptions},
    route::{self, AuthorizedProviderProfile, AuthorizedTargetRef, CredentialRef},
  },
  runtime::{BackendRuntimeConfig, CopilotManagedProfileConfig, CopilotRuntimeConfig},
};

pub(super) type ManagedTokenProviderCache = RwLock<HashMap<String, Arc<OnceCell<Arc<dyn TokenProvider>>>>>;
pub(super) const COPILOT_REQUEST_TIMEOUT: Duration = Duration::from_secs(30 * 60);
/// Textos por pedido de embeddings: el máximo que acepta Gemini.
const EMBEDDING_BATCH_SIZE: usize = 100;

struct AuthorizedCopilotRoute {
  config: std::sync::Arc<BackendRuntimeConfig>,
  slot: route::CatalogSlot,
  profiles: Vec<route::AuthorizedProviderProfile>,
  candidates: Vec<route::AuthorizedTargetRef>,
}

pub(super) struct EmbeddingTarget {
  pub(super) fingerprint: String,
  pub(super) route_source: &'static str,
  pub(super) provider: String,
  pub(super) model_id: String,
  pub(super) endpoint_fingerprint: String,
}

#[derive(Clone)]
pub(super) struct BackgroundEmbeddingProvider {
  pool: sqlx::PgPool,
  config: Arc<RwLock<Arc<BackendRuntimeConfig>>>,
  managed_token_providers: Arc<ManagedTokenProviderCache>,
}

impl BackgroundEmbeddingProvider {
  pub(super) fn new(
    pool: sqlx::PgPool,
    config: Arc<RwLock<Arc<BackendRuntimeConfig>>>,
    managed_token_providers: Arc<ManagedTokenProviderCache>,
  ) -> Self {
    Self {
      pool,
      config,
      managed_token_providers,
    }
  }

  fn config(&self) -> RuntimeResult<Arc<BackendRuntimeConfig>> {
    self
      .config
      .read()
      .map(|config| Arc::clone(&config))
      .map_err(|_| RuntimeError::invalid_state("BackendRuntime config lock poisoned"))
  }

  async fn route(&self, workspace_id: &str) -> RuntimeResult<AuthorizedCopilotRoute> {
    let config = self.config()?;
    if !config.copilot.enabled {
      return Err(RuntimeError::invalid_state("copilot_disabled"));
    }
    let slot = route::slot("index.embedding").expect("embedding route slot must exist");
    // Las tareas de fondo siempre usan la clave de la organización.
    let access = crate::llm::CopilotAccessProjection {
      organization: true,
      user_byok: false,
      server_byok: true,
      local_byok: false,
    };
    let profiles = context::load_profiles(
      &self.pool,
      &config,
      context::ProfileLoadInput {
        slot: &slot,
        workspace_id: Some(workspace_id),
        user_id: None,
        local_lease_id: None,
        access: &access,
        managed_target_id: None,
      },
    )
    .await?;
    let candidates = match route::decide(route::RoutePolicyInput {
      slot: &slot,
      byok_enabled: config.copilot.byok.enabled,
      organization_allowed: true,
      profiles: &profiles,
      target_override: None,
      target_override_managed: false,
    }) {
      route::RouteDecision::Ready(mut candidates) => {
        candidates.truncate(1);
        candidates
      }
      route::RouteDecision::Denied(reason) => return Err(RuntimeError::invalid_input(reason_name(reason))),
      route::RouteDecision::NoRoute(reason) => return Err(RuntimeError::invalid_state(reason_name(reason))),
    };
    Ok(AuthorizedCopilotRoute {
      config,
      slot,
      profiles,
      candidates,
    })
  }

  pub(super) async fn target(&self, workspace_id: &str) -> RuntimeResult<EmbeddingTarget> {
    target_from_route(&self.route(workspace_id).await?)
  }

  pub(super) async fn embed(
    &self,
    workspace_id: &str,
    expected_fingerprint: &str,
    inputs: Vec<String>,
    task_type: &str,
  ) -> RuntimeResult<Vec<Vec<f32>>> {
    // Kamayuq: la consulta tiene que usar el mismo modelo que el índice. Con
    // varios modelos de embeddings habilitados, "Automático" puede poner primero
    // otro (por ejemplo, uno recién habilitado); se usa el que coincide con el
    // índice, y solo ese, para no mezclar vectores de modelos distintos.
    let mut authorized = self.route(workspace_id).await?;
    let matching = (0..authorized.candidates.len())
      .find(|index| {
        target_for_candidate(&authorized, *index).is_ok_and(|target| target.fingerprint == expected_fingerprint)
      })
      .ok_or_else(|| RuntimeError::invalid_state("embedding_space_changed"))?;
    let chosen = authorized.candidates.swap_remove(matching);
    authorized.candidates = vec![chosen];
    let target = target_from_route(&authorized)?;
    let managed_credentials = resolve_managed_credentials(
      &authorized.config,
      &authorized.profiles,
      &authorized.candidates,
      &self.managed_token_providers,
    )
    .await?;
    let config = authorized.config;
    let slot = authorized.slot;
    let profiles = authorized.profiles;
    let candidates = authorized.candidates;
    let task_type = task_type.to_string();
    tokio::task::spawn_blocking(move || {
      // Kamayuq (#33, etapa 5): de a lotes. Gemini acepta hasta 100 textos por pedido.
      let mut vectors = Vec::with_capacity(inputs.len());
      for batch in inputs.chunks(EMBEDDING_BATCH_SIZE) {
        let request = llm_adapter::router::ExecutableRequest::Embedding(llm_adapter::core::EmbeddingRequest {
          model: target.model_id.clone(),
          inputs: batch.to_vec(),
          dimensions: Some(1024),
          task_type: Some(task_type.clone()),
        });
        let batch_vectors =
          dispatch::execute_embeddings(&config, &slot, request, &profiles, &candidates, &managed_credentials)?;
        if batch_vectors.len() != batch.len() {
          return Err(RuntimeError::invalid_state("embedding_count_mismatch"));
        }
        vectors.extend(batch_vectors);
      }
      Ok(vectors)
    })
    .await
    .map_err(|error| RuntimeError::invalid_state(format!("embedding execution task failed: {error}")))?
  }
}

fn target_from_route(authorized: &AuthorizedCopilotRoute) -> RuntimeResult<EmbeddingTarget> {
  target_for_candidate(authorized, 0)
}

fn target_for_candidate(authorized: &AuthorizedCopilotRoute, index: usize) -> RuntimeResult<EmbeddingTarget> {
  let candidate = authorized
    .candidates
    .get(index)
    .ok_or_else(|| RuntimeError::invalid_state("embedding_route_unavailable"))?;
  let profile = authorized
    .profiles
    .get(candidate.profile_index)
    .ok_or_else(|| RuntimeError::invalid_state("invalid embedding route profile"))?;
  let model = profile
    .models
    .get(candidate.model_index)
    .ok_or_else(|| RuntimeError::invalid_state("invalid embedding route model"))?;
  let route_source = match profile.source {
    route::ProfileSource::Server => "byok",
    route::ProfileSource::Managed => "managed",
    route::ProfileSource::Local | route::ProfileSource::Personal => {
      return Err(RuntimeError::invalid_state("embedding_route_unavailable"));
    }
  };
  let endpoint_fingerprint = hex::encode(Sha256::digest(format!("{:?}", profile.endpoint).as_bytes()));
  let identity = format!(
    "{route_source}|{}|{endpoint_fingerprint}|{}|1024|cosine|1",
    profile.provider, model.model_id
  );
  Ok(EmbeddingTarget {
    fingerprint: hex::encode(Sha256::digest(identity.as_bytes())),
    route_source,
    provider: profile.provider.clone(),
    model_id: model.model_id.clone(),
    endpoint_fingerprint,
  })
}

#[napi_derive::napi]
impl BackendRuntime {
  pub(super) async fn resolve_background_embedding_target(&self, workspace_id: &str) -> RuntimeResult<EmbeddingTarget> {
    BackgroundEmbeddingProvider::new(
      self.pool().await?,
      Arc::clone(&self.config),
      Arc::clone(&self.managed_token_providers),
    )
    .target(workspace_id)
    .await
  }

  #[napi]
  pub async fn execute_copilot(&self, input: CopilotExecuteInput) -> napi::Result<String> {
    self.execute_copilot_inner(input).await.map_err(to_napi_error)
  }

  /// Modelos que se pueden elegir para una ruta integrada: solo los que
  /// algún perfil de la organización tiene configurados y activos.
  #[napi]
  pub fn copilot_route_options(&self, route_id: String) -> napi::Result<Option<BuiltInRouteOptions>> {
    let config = self.config().map_err(to_napi_error)?;
    Ok(
      crate::llm::llm_get_built_in_route_options(route_id)
        .map(|options| configured_route_options(options, &config.copilot)),
    )
  }

  #[napi]
  pub async fn assert_copilot_route(&self, input: CopilotRouteCheckInput) -> napi::Result<()> {
    let slot = route::slot(&input.slot).ok_or_else(|| RuntimeError::invalid_input("unknown copilot route slot"));
    self
      .authorize_copilot_route(input, slot.map_err(to_napi_error)?)
      .await
      .map(|_| ())
      .map_err(to_napi_error)
  }
}

impl BackendRuntime {
  async fn execute_copilot_inner(&self, input: CopilotExecuteInput) -> RuntimeResult<String> {
    let (config, slot, request, profiles, candidates, managed_credentials) = self.prepare_copilot(input).await?;
    let output = tokio::task::spawn_blocking(move || {
      dispatch::execute(config, slot, request, profiles, candidates, managed_credentials)
    })
    .await
    .map_err(|error| RuntimeError::invalid_state(format!("copilot execution task failed: {error}")))??;
    serde_json::to_string(&output).map_err(|error| RuntimeError::json("serialize copilot execution failed", error))
  }

  pub(super) async fn prepare_copilot(
    &self,
    input: CopilotExecuteInput,
  ) -> RuntimeResult<stream::PreparedCopilotExecution> {
    let CopilotExecuteInput {
      slot,
      built_in_route_id,
      workspace_id,
      user_id,
      local_lease_id,
      access,
      managed_target_id,
      target_override,
      request,
    } = input;
    let base_slot = route::slot(&slot).ok_or_else(|| RuntimeError::invalid_input("unknown copilot route slot"))?;
    let (slot, request) = dispatch::request_and_slot(base_slot, request)?;
    let authorized = self
      .authorize_copilot_route(
        CopilotRouteCheckInput {
          slot: slot.id.to_string(),
          built_in_route_id,
          workspace_id,
          user_id,
          local_lease_id,
          access,
          managed_target_id,
          target_override,
        },
        slot,
      )
      .await?;
    let managed_credentials = self
      .resolve_managed_credentials(&authorized.config, &authorized.profiles, &authorized.candidates)
      .await?;
    Ok((
      authorized.config,
      authorized.slot,
      request,
      authorized.profiles,
      authorized.candidates,
      managed_credentials,
    ))
  }

  async fn resolve_managed_credentials(
    &self,
    config: &BackendRuntimeConfig,
    profiles: &[AuthorizedProviderProfile],
    candidates: &[AuthorizedTargetRef],
  ) -> RuntimeResult<HashMap<String, Zeroizing<String>>> {
    resolve_managed_credentials(config, profiles, candidates, &self.managed_token_providers).await
  }

  async fn authorize_copilot_route(
    &self,
    input: CopilotRouteCheckInput,
    slot: route::CatalogSlot,
  ) -> RuntimeResult<AuthorizedCopilotRoute> {
    let config = self.config()?;
    if !config.copilot.enabled {
      return Err(RuntimeError::invalid_state("copilot_disabled"));
    }
    // Kamayuq (#33): el modelo elegido en el selector del chat es el id del
    // modelo. Si ya no está activo en la organización (o es un id viejo del
    // catálogo de fábrica, como "luna"), se ignora y se usa Automático.
    let managed_target_id = input
      .managed_target_id
      .as_deref()
      .filter(|model_id| context::organization_has_model(&config.copilot, model_id));
    let profiles = context::load_profiles(
      &self.pool().await?,
      &config,
      context::ProfileLoadInput {
        slot: &slot,
        workspace_id: input.workspace_id.as_deref(),
        user_id: input.user_id.as_deref(),
        local_lease_id: input.local_lease_id.as_deref(),
        access: &input.access,
        managed_target_id,
      },
    )
    .await?;
    if managed_target_id.is_some() && input.target_override.is_some() {
      return Err(RuntimeError::invalid_input("multiple_target_selections"));
    }
    if managed_target_id.is_some() && !input.access.organization {
      return Err(RuntimeError::invalid_input(reason_name(
        route::RouteDecisionReason::OrganizationNotAllowed,
      )));
    }
    let target_override = if let Some(model_id) = managed_target_id {
      let model_id = model_id.to_string();
      let profile = profiles
        .iter()
        .find(|profile| {
          profile.source == route::ProfileSource::Managed
            && profile.models.iter().any(|model| model.model_id == model_id)
        })
        .ok_or_else(|| RuntimeError::invalid_state("managed_target_unavailable"))?;
      Some(route::TargetOverride {
        profile_id: profile.profile_id.clone(),
        model_id,
      })
    } else {
      input.target_override.map(|target| route::TargetOverride {
        profile_id: target.profile_id,
        model_id: target.model_id,
      })
    };
    let candidates = match route::decide(route::RoutePolicyInput {
      slot: &slot,
      byok_enabled: config.copilot.byok.enabled,
      organization_allowed: input.access.organization,
      profiles: &profiles,
      target_override: target_override.as_ref(),
      target_override_managed: managed_target_id.is_some(),
    }) {
      route::RouteDecision::Ready(candidates) => candidates,
      route::RouteDecision::Denied(reason) => {
        return Err(RuntimeError::invalid_input(reason_name(reason)));
      }
      route::RouteDecision::NoRoute(reason) => {
        return Err(RuntimeError::invalid_state(reason_name(reason)));
      }
    };
    Ok(AuthorizedCopilotRoute {
      config,
      slot,
      profiles,
      candidates,
    })
  }
}

/// Kamayuq (#33): opciones del selector de modelos del chat. Son los modelos
/// activos de la organización que sirven para chatear, en el orden del admin.
/// Por defecto, el que el admin eligió para el chat o, si no eligió, el primero.
/// Del catálogo de fábrica solo queda saber qué rutas tienen selector.
fn configured_route_options(options: BuiltInRouteOptions, config: &CopilotRuntimeConfig) -> BuiltInRouteOptions {
  let chat = route::slot("chat.default").expect("chat slot must exist");
  let names = crate::llm::byok_catalog()
    .providers
    .into_iter()
    .flat_map(|provider| provider.models)
    .map(|model| (model.model_id, model.display_name))
    .collect::<HashMap<_, _>>();
  let mut choices: Vec<BuiltInManagedTarget> = Vec::new();
  for profile in config.providers.profiles.iter().filter(|profile| profile.enabled) {
    for model_id in &profile.models {
      let serves_chat = llm_adapter::capability::provider_default_capability_upper_bound(&profile.provider, model_id)
        .is_some_and(|capabilities| llm_adapter::capability::declared_model_matches(&capabilities, &chat.requirements));
      if serves_chat && !choices.iter().any(|choice| &choice.id == model_id) {
        choices.push(BuiltInManagedTarget {
          id: model_id.clone(),
          display_name: names.get(model_id).cloned().unwrap_or_else(|| model_id.clone()),
        });
      }
    }
  }
  let default_target_id = route::task_model(&chat, &config.providers.tasks)
    .filter(|model_id| choices.iter().any(|choice| choice.id == *model_id))
    .map(str::to_string)
    .or_else(|| choices.first().map(|choice| choice.id.clone()));
  BuiltInRouteOptions {
    route_id: options.route_id,
    default_target_id,
    choices,
  }
}

async fn resolve_managed_credentials(
  config: &BackendRuntimeConfig,
  profiles: &[AuthorizedProviderProfile],
  candidates: &[AuthorizedTargetRef],
  cache: &ManagedTokenProviderCache,
) -> RuntimeResult<HashMap<String, Zeroizing<String>>> {
  let mut credentials = HashMap::new();
  for candidate in candidates {
    let profile = profiles
      .get(candidate.profile_index)
      .ok_or_else(|| RuntimeError::invalid_state("invalid authorized route profile"))?;
    let CredentialRef::Managed { profile_id } = &profile.credential_ref else {
      continue;
    };
    if credentials.contains_key(profile_id) {
      continue;
    }
    let managed = context::managed_profile(&config.copilot, profile_id)?;
    let token_provider = if matches!(managed.provider.as_str(), "geminiVertex" | "anthropicVertex") {
      Some(managed_token_provider(managed, cache).await?)
    } else {
      None
    };
    credentials.insert(
      profile_id.clone(),
      Zeroizing::new(dispatch::managed_credential(managed, token_provider).await?),
    );
  }
  Ok(credentials)
}

async fn managed_token_provider(
  profile: &CopilotManagedProfileConfig,
  cache: &ManagedTokenProviderCache,
) -> RuntimeResult<Arc<dyn TokenProvider>> {
  let config = serde_json::to_vec(&profile.config)
    .map_err(|error| RuntimeError::json("serialize managed Vertex profile failed", error))?;
  let cache_key = format!(
    "{}:{}:{}",
    profile.id,
    profile.provider,
    hex::encode(Sha256::digest(config))
  );
  let cell = {
    let mut providers = cache
      .write()
      .map_err(|_| RuntimeError::invalid_state("managed token provider cache lock poisoned"))?;
    Arc::clone(providers.entry(cache_key).or_insert_with(|| Arc::new(OnceCell::new())))
  };
  cell
    .get_or_try_init(|| dispatch::create_vertex_token_provider(profile))
    .await
    .map(Arc::clone)
}

fn reason_name(reason: route::RouteDecisionReason) -> &'static str {
  match reason {
    route::RouteDecisionReason::ByokDisabled => "byok_disabled",
    route::RouteDecisionReason::OrganizationNotAllowed => "organization_ai_not_allowed",
    route::RouteDecisionReason::ExplicitTargetUnavailable => "target_unavailable",
    route::RouteDecisionReason::NoCompatibleTarget => "no_compatible_target",
    route::RouteDecisionReason::ManagedPresetUnavailable => "managed_preset_unavailable",
  }
}

#[cfg(test)]
mod route_options_tests {
  use super::*;

  fn config(enabled: bool, models: &[&str], chat: Option<&str>) -> CopilotRuntimeConfig {
    let mut config = CopilotRuntimeConfig::default();
    config.providers.profiles = vec![CopilotManagedProfileConfig {
      id: "org".to_string(),
      provider: "gemini".to_string(),
      enabled,
      models: models.iter().map(|model| model.to_string()).collect(),
      config: serde_json::json!({}),
    }];
    if let Some(chat) = chat {
      config.providers.tasks.insert("chat".to_string(), chat.to_string());
    }
    config
  }

  fn chat_options(config: &CopilotRuntimeConfig) -> BuiltInRouteOptions {
    let options = crate::llm::llm_get_built_in_route_options("Chat With AFFiNE AI".to_string()).unwrap();
    configured_route_options(options, config)
  }

  fn ids(options: &BuiltInRouteOptions) -> Vec<&str> {
    options.choices.iter().map(|choice| choice.id.as_str()).collect()
  }

  #[test]
  fn lists_the_organization_chat_models_in_admin_order() {
    // Los modelos de embeddings no sirven para chatear y no aparecen.
    let options = chat_options(&config(
      true,
      &["gemini-3.7-flash", "gemini-embedding-001", "gemini-2.5-pro"],
      None,
    ));
    assert_eq!(ids(&options), ["gemini-3.7-flash", "gemini-2.5-pro"]);
    // Automático: el primero.
    assert_eq!(options.default_target_id.as_deref(), Some("gemini-3.7-flash"));
    assert!(options.choices[0].display_name.contains("Gemini"));

    // Con un modelo elegido para el chat, ese es el de por defecto.
    let options = chat_options(&config(
      true,
      &["gemini-3.7-flash", "gemini-2.5-pro"],
      Some("gemini-2.5-pro"),
    ));
    assert_eq!(options.default_target_id.as_deref(), Some("gemini-2.5-pro"));

    let options = chat_options(&config(false, &["gemini-3.7-flash"], None));
    assert!(options.choices.is_empty());
    assert_eq!(options.default_target_id, None);
  }
}
