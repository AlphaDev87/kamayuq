use llm_adapter::{
  capability::declared_model_matches,
  target::{BackendEndpoint, EgressPolicy, OpenAiDialect},
};

use super::CatalogSlot;
use crate::llm::byok::ByokModelDeclaration;

#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum ProfileSource {
  /// Clave personal de quien hace el pedido.
  Personal,
  /// Clave del espacio de trabajo.
  Server,
  /// Clave local de la app de escritorio.
  Local,
  /// Perfil de la organización.
  Managed,
}

impl ProfileSource {
  /// Prioridad entre las claves propias: la personal primero.
  fn rank(self) -> u8 {
    match self {
      Self::Personal => 0,
      Self::Server | Self::Local => 1,
      Self::Managed => 2,
    }
  }
}

pub(crate) struct AuthorizedProviderProfile {
  pub(crate) profile_id: String,
  pub(crate) source: ProfileSource,
  pub(crate) provider: String,
  pub(crate) endpoint: BackendEndpoint,
  pub(crate) openai_dialect: Option<OpenAiDialect>,
  pub(crate) egress_policy: EgressPolicy,
  pub(crate) models: Vec<ByokModelDeclaration>,
  pub(crate) sort_order: i32,
  pub(crate) credential_ref: CredentialRef,
}

pub(crate) enum CredentialRef {
  Envelope { encrypted: String, aad: Vec<u8> },
  Managed { profile_id: String },
}

#[derive(Clone, PartialEq, Eq)]
pub(crate) struct TargetOverride {
  pub(crate) profile_id: String,
  pub(crate) model_id: String,
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum RouteDecisionReason {
  ByokDisabled,
  OrganizationNotAllowed,
  ExplicitTargetUnavailable,
  NoCompatibleTarget,
  ManagedPresetUnavailable,
}

pub(crate) enum RouteDecision {
  Ready(Vec<AuthorizedTargetRef>),
  Denied(RouteDecisionReason),
  NoRoute(RouteDecisionReason),
}

pub(crate) struct AuthorizedTargetRef {
  pub(crate) profile_index: usize,
  pub(crate) model_index: usize,
}

pub(crate) struct RoutePolicyInput<'a> {
  pub(crate) slot: &'a CatalogSlot,
  pub(crate) byok_enabled: bool,
  pub(crate) organization_allowed: bool,
  pub(crate) profiles: &'a [AuthorizedProviderProfile],
  pub(crate) target_override: Option<&'a TargetOverride>,
  pub(crate) target_override_managed: bool,
}

/// Elige los modelos para una tarea. Las claves propias (BYOK) van primero;
/// si ninguna sirve, se usa el perfil de la organización (Managed). Kamayuq
/// (#33): si la persona puede usar la organización, sus modelos quedan además
/// como respaldo detrás de las claves propias, por si estas fallan (una clave
/// vencida, un endpoint que no responde).
pub(crate) fn decide(input: RoutePolicyInput<'_>) -> RouteDecision {
  if let Some(target) = input.target_override {
    if !input.target_override_managed && !input.byok_enabled {
      return RouteDecision::Denied(RouteDecisionReason::ByokDisabled);
    }
    if input.target_override_managed && !input.organization_allowed {
      return RouteDecision::Denied(RouteDecisionReason::OrganizationNotAllowed);
    }
    let mut selected = compatible_targets(&input, input.target_override_managed);
    selected.retain(|candidate| {
      let profile = &input.profiles[candidate.profile_index];
      let model = &profile.models[candidate.model_index];
      profile.profile_id == target.profile_id && model.model_id == target.model_id
    });
    return if selected.is_empty() {
      RouteDecision::Denied(RouteDecisionReason::ExplicitTargetUnavailable)
    } else {
      RouteDecision::Ready(selected)
    };
  }
  if input.target_override_managed {
    return RouteDecision::Denied(RouteDecisionReason::ExplicitTargetUnavailable);
  }
  if input.byok_enabled {
    let mut byok = compatible_targets(&input, false);
    if !byok.is_empty() {
      if input.organization_allowed {
        byok.extend(compatible_targets(&input, true));
      }
      return RouteDecision::Ready(byok);
    }
  }
  if !input.organization_allowed {
    return RouteDecision::Denied(RouteDecisionReason::OrganizationNotAllowed);
  }
  let managed = compatible_targets(&input, true);
  if !managed.is_empty() {
    return RouteDecision::Ready(managed);
  }
  // Hay perfiles cargados pero ninguno sirve para la tarea, o directamente
  // la organización no tiene un modelo configurado para ella.
  let has_usable_profiles = input
    .profiles
    .iter()
    .any(|profile| profile.source == ProfileSource::Managed || input.byok_enabled);
  if has_usable_profiles {
    RouteDecision::NoRoute(RouteDecisionReason::NoCompatibleTarget)
  } else {
    RouteDecision::NoRoute(RouteDecisionReason::ManagedPresetUnavailable)
  }
}

fn compatible_targets(input: &RoutePolicyInput<'_>, managed: bool) -> Vec<AuthorizedTargetRef> {
  let mut profiles = input
    .profiles
    .iter()
    .enumerate()
    .filter(|(_, profile)| (profile.source == ProfileSource::Managed) == managed)
    .collect::<Vec<_>>();
  profiles.sort_by_key(|(_, profile)| (profile.source.rank(), profile.sort_order));
  profiles
    .into_iter()
    .flat_map(|(profile_index, profile)| {
      profile
        .models
        .iter()
        .enumerate()
        .filter(|(_, model)| model.enabled && declared_model_matches(&model.capabilities, &input.slot.requirements))
        .map(move |(model_index, _)| AuthorizedTargetRef {
          profile_index,
          model_index,
        })
    })
    .collect()
}

#[cfg(test)]
mod tests {
  use llm_adapter::capability::{DeclaredModelCapability, ModelInput, ModelOutput};

  use super::*;
  use crate::llm::{byok::ByokModelDeclaration, route::catalog};

  fn profile(id: &str, source: ProfileSource, model: &str, output: ModelOutput) -> AuthorizedProviderProfile {
    AuthorizedProviderProfile {
      profile_id: id.to_string(),
      source,
      provider: "openai".to_string(),
      endpoint: BackendEndpoint::Custom("https://example.test/v1".to_string()),
      openai_dialect: Some(OpenAiDialect::Responses),
      egress_policy: EgressPolicy::PublicOnly,
      models: vec![ByokModelDeclaration {
        model_id: model.to_string(),
        enabled: true,
        capabilities: vec![DeclaredModelCapability {
          input: vec![ModelInput::Text],
          output: vec![output],
          features: vec![],
          attachment_kinds: vec![],
          attachment_sources: vec![],
        }],
      }],
      sort_order: 0,
      credential_ref: CredentialRef::Managed {
        profile_id: id.to_string(),
      },
    }
  }

  fn route(byok_enabled: bool, profiles: &[AuthorizedProviderProfile]) -> RouteDecision {
    let slot = catalog::slot("chat.default").unwrap();
    decide(RoutePolicyInput {
      slot: &slot,
      byok_enabled,
      organization_allowed: true,
      profiles,
      target_override: None,
      target_override_managed: false,
    })
  }

  fn chosen(decision: RouteDecision, profiles: &[AuthorizedProviderProfile]) -> Vec<String> {
    let RouteDecision::Ready(candidates) = decision else {
      panic!("route should resolve");
    };
    candidates
      .iter()
      .map(|candidate| profiles[candidate.profile_index].profile_id.clone())
      .collect()
  }

  #[test]
  fn organization_profile_routes_without_byok() {
    let managed = vec![profile("org", ProfileSource::Managed, "A", ModelOutput::Text)];
    assert_eq!(chosen(route(false, &managed), &managed), vec!["org"]);
    assert_eq!(chosen(route(true, &managed), &managed), vec!["org"]);
    assert!(matches!(
      route(true, &[]),
      RouteDecision::NoRoute(RouteDecisionReason::ManagedPresetUnavailable)
    ));
  }

  #[test]
  fn byok_goes_first_and_falls_back_to_organization() {
    let profiles = vec![
      profile("byok", ProfileSource::Server, "B", ModelOutput::Text),
      profile("org", ProfileSource::Managed, "A", ModelOutput::Text),
    ];
    // La organización queda de respaldo detrás de la clave propia (#33).
    assert_eq!(chosen(route(true, &profiles), &profiles), vec!["byok", "org"]);
    // BYOK apagado en el servidor: las claves propias se ignoran.
    assert_eq!(chosen(route(false, &profiles), &profiles), vec!["org"]);

    // Una clave propia que no sirve para la tarea no tapa a la organización.
    let profiles = vec![
      profile("byok", ProfileSource::Server, "B", ModelOutput::Image),
      profile("org", ProfileSource::Managed, "A", ModelOutput::Text),
    ];
    assert_eq!(chosen(route(true, &profiles), &profiles), vec!["org"]);
  }

  #[test]
  fn override_is_complete_and_custom_model_is_not_replaced_by_managed_model() {
    let slot = catalog::slot("chat.default").unwrap();
    let profiles = vec![
      profile("byok", ProfileSource::Server, "vendor/model:B", ModelOutput::Text),
      profile("managed", ProfileSource::Managed, "model:A", ModelOutput::Text),
    ];
    let target = TargetOverride {
      profile_id: "byok".to_string(),
      model_id: "vendor/model:B".to_string(),
    };
    let RouteDecision::Ready(candidates) = decide(RoutePolicyInput {
      slot: &slot,
      byok_enabled: true,
      organization_allowed: true,
      profiles: &profiles,
      target_override: Some(&target),
      target_override_managed: false,
    }) else {
      panic!("override should resolve");
    };
    assert_eq!(
      profiles[candidates[0].profile_index].models[candidates[0].model_index].model_id,
      "vendor/model:B"
    );
    assert!(matches!(
      decide(RoutePolicyInput {
        slot: &slot,
        byok_enabled: false,
        organization_allowed: true,
        profiles: &profiles,
        target_override: Some(&target),
        target_override_managed: false,
      }),
      RouteDecision::Denied(RouteDecisionReason::ByokDisabled)
    ));

    let managed_target = TargetOverride {
      profile_id: "managed".to_string(),
      model_id: "model:A".to_string(),
    };
    let RouteDecision::Ready(candidates) = decide(RoutePolicyInput {
      slot: &slot,
      byok_enabled: false,
      organization_allowed: true,
      profiles: &profiles,
      target_override: Some(&managed_target),
      target_override_managed: true,
    }) else {
      panic!("managed selection should resolve");
    };
    assert!(matches!(
      profiles[candidates[0].profile_index].source,
      ProfileSource::Managed
    ));

    let mut disabled = profile("disabled", ProfileSource::Server, "model:C", ModelOutput::Text);
    disabled.models[0].enabled = false;
    assert!(matches!(
      route(true, &[disabled]),
      RouteDecision::NoRoute(RouteDecisionReason::NoCompatibleTarget)
    ));
  }

  #[test]
  fn people_without_organization_access_only_use_their_own_keys() {
    let slot = catalog::slot("chat.default").unwrap();
    let decide_for = |profiles: &[AuthorizedProviderProfile], target: Option<&TargetOverride>, managed: bool| {
      decide(RoutePolicyInput {
        slot: &slot,
        byok_enabled: true,
        organization_allowed: false,
        profiles,
        target_override: target,
        target_override_managed: managed,
      })
    };
    let profiles = vec![
      profile("byok", ProfileSource::Server, "B", ModelOutput::Text),
      profile("org", ProfileSource::Managed, "A", ModelOutput::Text),
    ];
    assert_eq!(chosen(decide_for(&profiles, None, false), &profiles), vec!["byok"]);
    assert!(matches!(
      decide_for(&profiles[1..], None, false),
      RouteDecision::Denied(RouteDecisionReason::OrganizationNotAllowed)
    ));
    let org_target = TargetOverride {
      profile_id: "org".to_string(),
      model_id: "A".to_string(),
    };
    assert!(matches!(
      decide_for(&profiles, Some(&org_target), true),
      RouteDecision::Denied(RouteDecisionReason::OrganizationNotAllowed)
    ));
  }

  #[test]
  fn personal_keys_go_before_workspace_keys() {
    let mut workspace = profile("workspace", ProfileSource::Server, "B", ModelOutput::Text);
    workspace.sort_order = -1;
    let profiles = vec![
      workspace,
      profile("org", ProfileSource::Managed, "A", ModelOutput::Text),
      profile("mine", ProfileSource::Personal, "C", ModelOutput::Text),
    ];
    assert_eq!(
      chosen(route(true, &profiles), &profiles),
      vec!["mine", "workspace", "org"]
    );
  }
}
