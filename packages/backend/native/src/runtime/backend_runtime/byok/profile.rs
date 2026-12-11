use std::collections::{HashMap, HashSet};

use sqlx::{FromRow, PgPool};
use uuid::Uuid;

use super::{RuntimeError, RuntimeResult};
use crate::llm::{
  ByokOwnerInput, ByokProfileDefinition, ByokProfileOutput, ByokValidationOutput, CreateByokProfileInput,
  ProbeByokDraftInput, ProbeByokProfileInput, ReorderByokProfilesInput, ReplaceByokProfileInput,
  RotateByokCredentialInput,
  byok::{ByokPolicy, CredentialEnvelopeKey, SensitiveCredential, reconcile_validation, server_aad, user_aad},
  validate_definition,
};

/// Dueño de una clave: un espacio de trabajo o una persona (clave personal).
/// Las dos viven en la misma tabla; cada fila tiene exactamente un dueño.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) enum ByokOwner {
  Workspace(String),
  User(String),
}

impl ByokOwner {
  pub(crate) fn from_input(input: &ByokOwnerInput) -> RuntimeResult<Self> {
    let present = |value: &Option<String>| value.as_ref().filter(|value| !value.trim().is_empty()).cloned();
    match (present(&input.workspace_id), present(&input.user_id)) {
      (Some(workspace_id), None) => Ok(Self::Workspace(workspace_id)),
      (None, Some(user_id)) => Ok(Self::User(user_id)),
      _ => Err(RuntimeError::invalid_input(
        "BYOK owner requires exactly one of workspaceId or userId",
      )),
    }
  }

  fn column(&self) -> &'static str {
    match self {
      Self::Workspace(_) => "workspace_id",
      Self::User(_) => "user_id",
    }
  }

  pub(crate) fn id(&self) -> &str {
    match self {
      Self::Workspace(id) | Self::User(id) => id,
    }
  }

  pub(crate) fn workspace_id(&self) -> Option<&str> {
    match self {
      Self::Workspace(id) => Some(id),
      Self::User(_) => None,
    }
  }

  fn user_id(&self) -> Option<&str> {
    match self {
      Self::User(id) => Some(id),
      Self::Workspace(_) => None,
    }
  }

  fn lock_key(&self) -> String {
    match self {
      // La clave de los espacios de trabajo se mantiene como estaba.
      Self::Workspace(id) => id.clone(),
      Self::User(id) => format!("byok:user:{id}"),
    }
  }

  pub(crate) fn aad(&self, profile_id: &str, provider: &str, endpoint_identity: &str) -> Vec<u8> {
    match self {
      Self::Workspace(id) => server_aad(id, profile_id, provider, endpoint_identity),
      Self::User(id) => user_aad(id, profile_id, provider, endpoint_identity),
    }
  }

  /// Reemplaza `OWNER` en la consulta por la columna del dueño.
  pub(crate) fn sql(&self, query: &str) -> String {
    query.replace("OWNER", self.column())
  }
}

#[derive(FromRow)]
struct ProfileRow {
  id: String,
  workspace_id: Option<String>,
  user_id: Option<String>,
  provider: String,
  name: String,
  description: Option<String>,
  encrypted_api_key: String,
  definition: serde_json::Value,
  sort_order: i32,
  enabled: bool,
  revision: i32,
  credential_generation: i32,
  validation: Option<serde_json::Value>,
}

impl ProfileRow {
  fn owner(&self) -> RuntimeResult<ByokOwner> {
    ByokOwner::from_input(&ByokOwnerInput {
      workspace_id: self.workspace_id.clone(),
      user_id: self.user_id.clone(),
    })
  }

  fn aad(&self, endpoint_identity: &str) -> RuntimeResult<Vec<u8>> {
    Ok(self.owner()?.aad(&self.id, &self.provider, endpoint_identity))
  }
}

#[derive(FromRow)]
struct ProfileAdmissionRow {
  provider: String,
  revision: i32,
}

pub(in super::super) async fn list(pool: &PgPool, owner: &ByokOwner) -> RuntimeResult<Vec<ByokProfileOutput>> {
  let rows = sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    SELECT id, workspace_id, user_id, provider, name, description, encrypted_api_key,
           definition, sort_order, enabled, revision, credential_generation, validation
    FROM ai_workspace_byok_configs
    WHERE OWNER = $1
    ORDER BY sort_order ASC, created_at ASC
    "#,
  ))
  .bind(owner.id())
  .fetch_all(pool)
  .await
  .map_err(|error| RuntimeError::database("list BYOK profiles failed", error))?;
  // Rows written by the previous release while it shares the database carry
  // only the database-default definition and fail to parse; skip them until
  // that release is retired.
  Ok(rows.into_iter().filter_map(|row| profile_output(row).ok()).collect())
}

pub(in super::super) async fn create(
  pool: &PgPool,
  root_secret: &[u8],
  policy: &ByokPolicy,
  input: CreateByokProfileInput,
) -> RuntimeResult<ByokProfileOutput> {
  let owner = ByokOwner::from_input(&input.owner)?;
  require_text(&input.name, "name")?;
  require_text(&input.credential, "credential")?;
  require_text(&input.actor_user_id, "actorUserId")?;
  let definition = validate_definition(&input.provider, input.definition)
    .map_err(|error| RuntimeError::invalid_input(error.to_string()))?;
  admit_owner(policy, &owner)?;
  policy.admit(&input.provider, &definition.endpoint).await?;
  let key = envelope_key(root_secret)?;
  let profile_id = Uuid::new_v4().to_string();
  let aad = owner.aad(&profile_id, &input.provider, definition.endpoint_identity());
  let encrypted = key
    .encrypt(&SensitiveCredential::new(input.credential.into_bytes()), &aad)
    .map_err(|_| RuntimeError::invalid_state("credential_unavailable"))?;
  let definition_json =
    serde_json::to_value(&definition).map_err(|error| RuntimeError::json("serialize BYOK definition failed", error))?;

  let mut tx = pool
    .begin()
    .await
    .map_err(|error| RuntimeError::database("create BYOK profile transaction failed", error))?;
  sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
    .bind(owner.lock_key())
    .execute(&mut *tx)
    .await
    .map_err(|error| RuntimeError::database("lock BYOK profile order failed", error))?;
  let sort_order = sqlx::query_scalar::<_, i32>(
    &owner.sql("SELECT COALESCE(MAX(sort_order) + 1, 0)::int FROM ai_workspace_byok_configs WHERE OWNER = $1"),
  )
  .bind(owner.id())
  .fetch_one(&mut *tx)
  .await
  .map_err(|error| RuntimeError::database("resolve BYOK profile order failed", error))?;
  let row = sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    INSERT INTO ai_workspace_byok_configs (
      id, workspace_id, user_id, provider, name, description, encrypted_api_key,
      definition, sort_order, enabled, created_by, updated_by, created_at, updated_at
    )
    VALUES ($1, $2, $11, $3, $4, $5, $6, $7, $8, $9, $10, $10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    ON CONFLICT (OWNER, provider, name) DO UPDATE
    SET id = EXCLUDED.id,
        description = EXCLUDED.description,
        encrypted_api_key = EXCLUDED.encrypted_api_key,
        definition = EXCLUDED.definition,
        sort_order = EXCLUDED.sort_order,
        enabled = EXCLUDED.enabled,
        revision = 1,
        credential_generation = 1,
        validation = NULL,
        created_by = EXCLUDED.created_by,
        updated_by = EXCLUDED.updated_by,
        created_at = EXCLUDED.created_at,
        updated_at = EXCLUDED.updated_at
    WHERE ai_workspace_byok_configs.definition = '{}'::jsonb
    RETURNING id, workspace_id, user_id, provider, name, description, encrypted_api_key,
              definition, sort_order, enabled, revision, credential_generation, validation
    "#,
  ))
  .bind(&profile_id)
  .bind(owner.workspace_id())
  .bind(&input.provider)
  .bind(&input.name)
  .bind(&input.description)
  .bind(encrypted)
  .bind(definition_json)
  .bind(sort_order)
  .bind(input.enabled)
  .bind(&input.actor_user_id)
  .bind(owner.user_id())
  .fetch_optional(&mut *tx)
  .await
  .map_err(|error| RuntimeError::database("create BYOK profile failed", error))?
  .ok_or_else(|| RuntimeError::invalid_input("BYOK profile name already exists"))?;
  tx.commit()
    .await
    .map_err(|error| RuntimeError::database("create BYOK profile commit failed", error))?;
  profile_output(row)
}

pub(in super::super) async fn replace(
  pool: &PgPool,
  root_secret: &[u8],
  policy: &ByokPolicy,
  input: ReplaceByokProfileInput,
) -> RuntimeResult<ByokProfileOutput> {
  let owner = ByokOwner::from_input(&input.owner)?;
  require_text(&input.name, "name")?;
  require_text(&input.actor_user_id, "actorUserId")?;
  if let Some(credential) = input.credential.as_deref() {
    require_text(credential, "credential")?;
  }
  if input.expected_revision < 1 {
    return Err(RuntimeError::invalid_input("expectedRevision is required"));
  }
  let admission = select_profile_for_admission(pool, &owner, &input.profile_id).await?;
  if admission.revision != input.expected_revision {
    return Err(RuntimeError::invalid_input("byok_revision_conflict"));
  }
  let definition = validate_definition(&admission.provider, input.definition)
    .map_err(|error| RuntimeError::invalid_input(error.to_string()))?;
  admit_owner(policy, &owner)?;
  policy.admit(&admission.provider, &definition.endpoint).await?;

  let mut tx = pool
    .begin()
    .await
    .map_err(|error| RuntimeError::database("replace BYOK profile transaction failed", error))?;
  let old = select_profile_for_update(&mut tx, &owner, &input.profile_id).await?;
  if old.revision != input.expected_revision {
    return Err(RuntimeError::invalid_input("byok_revision_conflict"));
  }
  let old_definition = parse_definition(old.definition.clone())?;
  let key = envelope_key(root_secret)?;
  let credential_changed = input.credential.is_some();
  let credential = if let Some(credential) = input.credential {
    SensitiveCredential::new(credential.into_bytes())
  } else {
    key
      .decrypt(&old.encrypted_api_key, &old.aad(old_definition.endpoint_identity())?)
      .map_err(|_| RuntimeError::invalid_state("credential_unavailable"))?
  };
  let encrypted = key
    .encrypt(&credential, &old.aad(definition.endpoint_identity())?)
    .map_err(|_| RuntimeError::invalid_state("credential_unavailable"))?;
  let definition_json =
    serde_json::to_value(&definition).map_err(|error| RuntimeError::json("serialize BYOK definition failed", error))?;
  let credential_generation = old.credential_generation + i32::from(credential_changed);
  let validation = reconcile_validation(
    parse_validation(old.validation)?,
    &old_definition,
    &definition,
    credential_generation,
    credential_changed,
  )
  .map(serde_json::to_value)
  .transpose()
  .map_err(|error| RuntimeError::json("serialize BYOK validation failed", error))?;
  let row = sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    UPDATE ai_workspace_byok_configs
    SET name = $3, description = $4, definition = $5, encrypted_api_key = $6,
        enabled = $7, credential_generation = $8, validation = $9,
        revision = revision + 1, updated_by = $10, updated_at = CURRENT_TIMESTAMP
    WHERE OWNER = $1 AND id = $2 AND revision = $11
    RETURNING id, workspace_id, user_id, provider, name, description, encrypted_api_key,
              definition, sort_order, enabled, revision, credential_generation, validation
    "#,
  ))
  .bind(owner.id())
  .bind(&input.profile_id)
  .bind(&input.name)
  .bind(&input.description)
  .bind(definition_json)
  .bind(encrypted)
  .bind(input.enabled)
  .bind(credential_generation)
  .bind(validation)
  .bind(&input.actor_user_id)
  .bind(input.expected_revision)
  .fetch_optional(&mut *tx)
  .await
  .map_err(|error| RuntimeError::database("replace BYOK profile failed", error))?
  .ok_or_else(|| RuntimeError::invalid_input("byok_revision_conflict"))?;
  tx.commit()
    .await
    .map_err(|error| RuntimeError::database("replace BYOK profile commit failed", error))?;
  profile_output(row)
}

async fn select_profile_for_admission(
  pool: &PgPool,
  owner: &ByokOwner,
  profile_id: &str,
) -> RuntimeResult<ProfileAdmissionRow> {
  sqlx::query_as::<_, ProfileAdmissionRow>(
    &owner.sql("SELECT provider, revision FROM ai_workspace_byok_configs WHERE OWNER = $1 AND id = $2"),
  )
  .bind(owner.id())
  .bind(profile_id)
  .fetch_optional(pool)
  .await
  .map_err(|error| RuntimeError::database("load BYOK profile admission data failed", error))?
  .ok_or_else(|| RuntimeError::invalid_input("BYOK profile not found"))
}

pub(in super::super) async fn rotate(
  pool: &PgPool,
  root_secret: &[u8],
  input: RotateByokCredentialInput,
) -> RuntimeResult<ByokProfileOutput> {
  let owner = ByokOwner::from_input(&input.owner)?;
  require_text(&input.credential, "credential")?;
  require_text(&input.actor_user_id, "actorUserId")?;
  if input.expected_revision < 1 {
    return Err(RuntimeError::invalid_input("expectedRevision is required"));
  }
  let mut tx = pool
    .begin()
    .await
    .map_err(|error| RuntimeError::database("rotate BYOK credential transaction failed", error))?;
  let profile = select_profile_for_update(&mut tx, &owner, &input.profile_id).await?;
  if profile.revision != input.expected_revision {
    return Err(RuntimeError::invalid_input("byok_revision_conflict"));
  }
  let definition = parse_definition(profile.definition.clone())?;
  let encrypted = envelope_key(root_secret)?
    .encrypt(
      &SensitiveCredential::new(input.credential.into_bytes()),
      &profile.aad(definition.endpoint_identity())?,
    )
    .map_err(|_| RuntimeError::invalid_state("credential_unavailable"))?;
  let row = sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    UPDATE ai_workspace_byok_configs
    SET encrypted_api_key = $3, credential_generation = credential_generation + 1,
        validation = NULL, revision = revision + 1, updated_by = $4,
        updated_at = CURRENT_TIMESTAMP
    WHERE OWNER = $1 AND id = $2 AND revision = $5
    RETURNING id, workspace_id, user_id, provider, name, description, encrypted_api_key,
              definition, sort_order, enabled, revision, credential_generation, validation
    "#,
  ))
  .bind(owner.id())
  .bind(&input.profile_id)
  .bind(encrypted)
  .bind(&input.actor_user_id)
  .bind(input.expected_revision)
  .fetch_optional(&mut *tx)
  .await
  .map_err(|error| RuntimeError::database("rotate BYOK credential failed", error))?
  .ok_or_else(|| RuntimeError::invalid_input("byok_revision_conflict"))?;
  tx.commit()
    .await
    .map_err(|error| RuntimeError::database("rotate BYOK credential commit failed", error))?;
  profile_output(row)
}

pub(in super::super) async fn delete(pool: &PgPool, owner: &ByokOwner, profile_id: &str) -> RuntimeResult<bool> {
  let affected = sqlx::query(&owner.sql("DELETE FROM ai_workspace_byok_configs WHERE OWNER = $1 AND id = $2"))
    .bind(owner.id())
    .bind(profile_id)
    .execute(pool)
    .await
    .map_err(|error| RuntimeError::database("delete BYOK profile failed", error))?
    .rows_affected();
  Ok(affected == 1)
}

pub(in super::super) async fn reorder(
  pool: &PgPool,
  input: ReorderByokProfilesInput,
) -> RuntimeResult<Vec<ByokProfileOutput>> {
  let owner = ByokOwner::from_input(&input.owner)?;
  require_text(&input.actor_user_id, "actorUserId")?;
  let unique = input
    .profiles
    .iter()
    .map(|profile| profile.profile_id.as_str())
    .collect::<HashSet<_>>();
  if unique.len() != input.profiles.len() {
    return Err(RuntimeError::invalid_input("duplicate BYOK profile id"));
  }
  let mut tx = pool
    .begin()
    .await
    .map_err(|error| RuntimeError::database("reorder BYOK profiles transaction failed", error))?;
  sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
    .bind(owner.lock_key())
    .execute(&mut *tx)
    .await
    .map_err(|error| RuntimeError::database("lock BYOK profile order failed", error))?;
  let current = sqlx::query_as::<_, (String, i32)>(
    &owner.sql("SELECT id, revision FROM ai_workspace_byok_configs WHERE OWNER = $1 ORDER BY sort_order, created_at"),
  )
  .bind(owner.id())
  .fetch_all(&mut *tx)
  .await
  .map_err(|error| RuntimeError::database("read BYOK profile order failed", error))?;
  let current_set = current
    .iter()
    .map(|(profile_id, _)| profile_id.as_str())
    .collect::<HashSet<_>>();
  if current_set != unique {
    return Err(RuntimeError::invalid_input(
      "BYOK profile order must contain every server profile",
    ));
  }
  let revisions = current.into_iter().collect::<HashMap<_, _>>();
  if input
    .profiles
    .iter()
    .any(|profile| revisions.get(&profile.profile_id).copied() != Some(profile.expected_revision))
  {
    return Err(RuntimeError::invalid_input("byok_revision_conflict"));
  }
  for (sort_order, profile) in input.profiles.iter().enumerate() {
    let updated = sqlx::query(&owner.sql(
      "UPDATE ai_workspace_byok_configs SET sort_order = $3, revision = revision + 1, updated_by = $4, updated_at = \
       CURRENT_TIMESTAMP WHERE OWNER = $1 AND id = $2 AND revision = $5",
    ))
    .bind(owner.id())
    .bind(&profile.profile_id)
    .bind(sort_order as i32)
    .bind(&input.actor_user_id)
    .bind(profile.expected_revision)
    .execute(&mut *tx)
    .await
    .map_err(|error| RuntimeError::database("update BYOK profile order failed", error))?
    .rows_affected();
    if updated != 1 {
      return Err(RuntimeError::invalid_input("byok_revision_conflict"));
    }
  }
  let rows = sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    SELECT id, workspace_id, user_id, provider, name, description, encrypted_api_key,
           definition, sort_order, enabled, revision, credential_generation, validation
    FROM ai_workspace_byok_configs
    WHERE OWNER = $1
    ORDER BY sort_order, created_at
    "#,
  ))
  .bind(owner.id())
  .fetch_all(&mut *tx)
  .await
  .map_err(|error| RuntimeError::database("read reordered BYOK profiles failed", error))?;
  tx.commit()
    .await
    .map_err(|error| RuntimeError::database("reorder BYOK profiles commit failed", error))?;
  rows.into_iter().map(profile_output).collect()
}

pub(in super::super) async fn probe_profile(
  pool: &PgPool,
  root_secret: &[u8],
  policy: &ByokPolicy,
  input: ProbeByokProfileInput,
) -> RuntimeResult<crate::llm::ByokProbeResultOutput> {
  let owner = ByokOwner::from_input(&input.owner)?;
  let profile = sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    SELECT id, workspace_id, user_id, provider, name, description, encrypted_api_key,
           definition, sort_order, enabled, revision, credential_generation, validation
    FROM ai_workspace_byok_configs
    WHERE OWNER = $1 AND id = $2
    "#,
  ))
  .bind(owner.id())
  .bind(&input.profile_id)
  .fetch_optional(pool)
  .await
  .map_err(|error| RuntimeError::database("read BYOK profile for probe failed", error))?
  .ok_or_else(|| RuntimeError::invalid_input("BYOK profile not found"))?;
  let definition = parse_definition(profile.definition.clone())?;
  admit_owner(policy, &owner)?;
  policy.admit(&profile.provider, &definition.endpoint).await?;
  let credential = envelope_key(root_secret)?
    .decrypt(
      &profile.encrypted_api_key,
      &profile.aad(definition.endpoint_identity())?,
    )
    .map_err(|_| RuntimeError::invalid_state("credential_unavailable"))?;
  let mut result =
    super::probe::execute_probe(&profile.provider, &definition, credential, policy, input.checks).await?;
  let validation = ByokValidationOutput {
    definition_fingerprint: result.definition_fingerprint.clone(),
    credential_generation: profile.credential_generation,
    connection: result.connection.clone(),
    models: result.models.clone(),
  };
  let validation =
    serde_json::to_value(validation).map_err(|error| RuntimeError::json("serialize BYOK validation failed", error))?;
  let updated = sqlx::query(&owner.sql(
    "UPDATE ai_workspace_byok_configs SET validation = $3 WHERE OWNER = $1 AND id = $2 AND revision = $4 AND \
     credential_generation = $5",
  ))
  .bind(owner.id())
  .bind(&input.profile_id)
  .bind(validation)
  .bind(profile.revision)
  .bind(profile.credential_generation)
  .execute(pool)
  .await
  .map_err(|error| RuntimeError::database("record BYOK profile probe failed", error))?
  .rows_affected();
  result.stale = updated != 1;
  Ok(result)
}

pub(in super::super) async fn probe_draft(
  pool: &PgPool,
  root_secret: &[u8],
  policy: &ByokPolicy,
  input: ProbeByokDraftInput,
) -> RuntimeResult<crate::llm::ByokProbeResultOutput> {
  let owner = ByokOwner::from_input(&input.owner)?;
  let definition = validate_definition(&input.provider, input.definition)
    .map_err(|error| RuntimeError::invalid_input(error.to_string()))?;
  admit_owner(policy, &owner)?;
  policy.admit(&input.provider, &definition.endpoint).await?;
  let credential = match (input.credential, input.profile_id, input.expected_revision) {
    (Some(credential), None, None) => {
      require_text(&credential, "credential")?;
      SensitiveCredential::new(credential.into_bytes())
    }
    (None, Some(profile_id), Some(expected_revision)) => {
      let profile = sqlx::query_as::<_, ProfileRow>(&owner.sql(
        r#"
        SELECT id, workspace_id, user_id, provider, name, description, encrypted_api_key,
               definition, sort_order, enabled, revision, credential_generation, validation
        FROM ai_workspace_byok_configs
        WHERE OWNER = $1 AND id = $2
        "#,
      ))
      .bind(owner.id())
      .bind(&profile_id)
      .fetch_optional(pool)
      .await
      .map_err(|error| RuntimeError::database("read BYOK profile for draft probe failed", error))?
      .ok_or_else(|| RuntimeError::invalid_input("BYOK profile not found"))?;
      if profile.provider != input.provider || profile.revision != expected_revision {
        return Err(RuntimeError::invalid_input("byok_revision_conflict"));
      }
      let stored_definition = parse_definition(profile.definition.clone())?;
      envelope_key(root_secret)?
        .decrypt(
          &profile.encrypted_api_key,
          &profile.aad(stored_definition.endpoint_identity())?,
        )
        .map_err(|_| RuntimeError::invalid_state("credential_unavailable"))?
    }
    _ => {
      return Err(RuntimeError::invalid_input(
        "draft probe requires either credential or stored profile revision",
      ));
    }
  };
  super::probe::execute_probe(&input.provider, &definition, credential, policy, input.checks).await
}

async fn select_profile_for_update(
  tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
  owner: &ByokOwner,
  profile_id: &str,
) -> RuntimeResult<ProfileRow> {
  sqlx::query_as::<_, ProfileRow>(&owner.sql(
    r#"
    SELECT id, workspace_id, user_id, provider, name, description, encrypted_api_key,
           definition, sort_order, enabled, revision, credential_generation, validation
    FROM ai_workspace_byok_configs
    WHERE OWNER = $1 AND id = $2
    FOR UPDATE
    "#,
  ))
  .bind(owner.id())
  .bind(profile_id)
  .fetch_optional(&mut **tx)
  .await
  .map_err(|error| RuntimeError::database("read BYOK profile failed", error))?
  .ok_or_else(|| RuntimeError::invalid_input("BYOK profile not found"))
}

pub(super) fn envelope_key(root_secret: &[u8]) -> RuntimeResult<CredentialEnvelopeKey> {
  CredentialEnvelopeKey::derive(root_secret)
    .map_err(|_| RuntimeError::invalid_state("stable crypto.privateKey is required for persistent BYOK"))
}

fn parse_definition(value: serde_json::Value) -> RuntimeResult<ByokProfileDefinition> {
  serde_json::from_value(value).map_err(|error| RuntimeError::json("invalid stored BYOK definition", error))
}

fn profile_output(row: ProfileRow) -> RuntimeResult<ByokProfileOutput> {
  let definition = parse_definition(row.definition)?;
  let validation = parse_validation(row.validation)?;
  Ok(ByokProfileOutput {
    profile_id: row.id,
    workspace_id: row.workspace_id,
    user_id: row.user_id,
    provider: row.provider,
    name: row.name,
    description: row.description,
    definition: definition.into(),
    enabled: row.enabled,
    sort_order: row.sort_order,
    revision: row.revision,
    validation,
  })
}

fn parse_validation(value: Option<serde_json::Value>) -> RuntimeResult<Option<ByokValidationOutput>> {
  value
    .map(|value| {
      serde_json::from_value(value).map_err(|error| RuntimeError::json("invalid stored BYOK validation", error))
    })
    .transpose()
}

pub(super) fn require_text(value: &str, field: &'static str) -> RuntimeResult<()> {
  if value.trim().is_empty() {
    Err(RuntimeError::invalid_input(format!("{field} is required")))
  } else {
    Ok(())
  }
}

/// Kamayuq (#33): sin `byok.workspaceKeys`, no se cargan ni se prueban claves de un
/// espacio de trabajo. Listarlas y borrarlas sigue andando, para poder limpiarlas.
fn admit_owner(policy: &ByokPolicy, owner: &ByokOwner) -> RuntimeResult<()> {
  if matches!(owner, ByokOwner::Workspace(_)) && !policy.allows_workspace_keys() {
    return Err(RuntimeError::invalid_input("workspace BYOK keys are disabled"));
  }
  Ok(())
}

#[cfg(test)]
mod tests {
  use super::{ByokOwner, ByokPolicy, PgPool, Uuid, create, delete, list};
  use crate::{
    llm::{
      ByokCapabilityInput, ByokEndpointInput, ByokModelDeclarationInput, ByokOwnerInput, ByokProfileDefinitionInput,
      CreateByokProfileInput,
    },
    runtime::config::CopilotByokRuntimeConfig,
  };

  #[tokio::test]
  async fn list_skips_rows_with_unparseable_legacy_definition() {
    let Ok(database_url) = std::env::var("DATABASE_URL") else {
      return;
    };
    let pool = PgPool::connect(&database_url).await.unwrap();
    let workspace_id = format!("byok-legacy-{}", Uuid::new_v4());
    sqlx::query("INSERT INTO workspaces (id) VALUES ($1)")
      .bind(&workspace_id)
      .execute(&pool)
      .await
      .unwrap();
    // a row as written by the previous release while it shares the database:
    // definition is left at the database default and cannot be parsed
    for (id, name, definition) in [
      (Uuid::new_v4().to_string(), "legacy", "{}"),
      (
        Uuid::new_v4().to_string(),
        "valid",
        r#"{"endpoint":{"kind":"provider_default"},"models":[]}"#,
      ),
    ] {
      sqlx::query(
        "INSERT INTO ai_workspace_byok_configs (id, workspace_id, provider, name, encrypted_api_key, definition, \
         created_at, updated_at) VALUES ($1, $2, 'openai', $3, 'x', $4::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
      )
      .bind(&id)
      .bind(&workspace_id)
      .bind(name)
      .bind(definition)
      .execute(&pool)
      .await
      .unwrap();
    }

    let owner = ByokOwner::Workspace(workspace_id.clone());
    let profiles = list(&pool, &owner).await.unwrap();
    assert_eq!(profiles.len(), 1);
    assert_eq!(profiles[0].name, "valid");

    let input = || CreateByokProfileInput {
      owner: ByokOwnerInput {
        workspace_id: Some(workspace_id.clone()),
        user_id: None,
      },
      provider: "openai".to_string(),
      name: "legacy".to_string(),
      description: None,
      credential: "replacement-key".to_string(),
      definition: ByokProfileDefinitionInput {
        endpoint: ByokEndpointInput {
          kind: "provider_default".to_string(),
          url: None,
          dialect: None,
        },
        models: vec![ByokModelDeclarationInput {
          model_id: "gpt-4o-mini".to_string(),
          enabled: true,
          capabilities: vec![ByokCapabilityInput {
            input: vec!["text".to_string()],
            output: vec!["text".to_string()],
            features: vec![],
            attachment_kinds: vec![],
            attachment_sources: vec![],
          }],
        }],
      },
      enabled: true,
      actor_user_id: "user-1".to_string(),
    };
    // Sin byok.workspaceKeys no se crean claves del espacio de trabajo.
    let off = ByokPolicy::from(&CopilotByokRuntimeConfig::default());
    assert!(create(&pool, &[7; 32], &off, input()).await.is_err());
    let policy = ByokPolicy::from(&CopilotByokRuntimeConfig {
      workspace_keys: true,
      ..Default::default()
    });
    create(&pool, &[7; 32], &policy, input()).await.unwrap();
    let profiles = list(&pool, &owner).await.unwrap();
    assert_eq!(profiles.len(), 2);
    assert!(profiles.iter().any(|profile| profile.name == "legacy"));
    assert!(create(&pool, &[7; 32], &policy, input()).await.is_err());

    sqlx::query("DELETE FROM ai_workspace_byok_configs WHERE workspace_id = $1")
      .bind(&workspace_id)
      .execute(&pool)
      .await
      .unwrap();
    sqlx::query("DELETE FROM workspaces WHERE id = $1")
      .bind(&workspace_id)
      .execute(&pool)
      .await
      .unwrap();
  }

  fn openai_definition() -> ByokProfileDefinitionInput {
    ByokProfileDefinitionInput {
      endpoint: ByokEndpointInput {
        kind: "provider_default".to_string(),
        url: None,
        dialect: None,
      },
      models: vec![ByokModelDeclarationInput {
        model_id: "gpt-4o-mini".to_string(),
        enabled: true,
        capabilities: vec![ByokCapabilityInput {
          input: vec!["text".to_string()],
          output: vec!["text".to_string()],
          features: vec![],
          attachment_kinds: vec![],
          attachment_sources: vec![],
        }],
      }],
    }
  }

  #[test]
  fn owner_requires_exactly_one_of_workspace_or_user() {
    let owner = |workspace_id: Option<&str>, user_id: Option<&str>| {
      ByokOwner::from_input(&ByokOwnerInput {
        workspace_id: workspace_id.map(str::to_string),
        user_id: user_id.map(str::to_string),
      })
    };
    assert_eq!(owner(Some("w"), None).unwrap(), ByokOwner::Workspace("w".to_string()));
    assert_eq!(owner(None, Some("u")).unwrap(), ByokOwner::User("u".to_string()));
    assert!(owner(Some("w"), Some("u")).is_err());
    assert!(owner(None, None).is_err());
    assert!(owner(Some(" "), None).is_err());
    // La clave de una persona no se puede descifrar como si fuera de un espacio
    // de trabajo con el mismo id, ni al revés.
    assert_ne!(
      ByokOwner::User("x".to_string()).aad("p", "openai", "default"),
      ByokOwner::Workspace("x".to_string()).aad("p", "openai", "default")
    );
  }

  #[tokio::test]
  async fn personal_keys_are_separate_from_workspace_keys() {
    let Ok(database_url) = std::env::var("DATABASE_URL") else {
      return;
    };
    let pool = PgPool::connect(&database_url).await.unwrap();
    let user_id = format!("byok-user-{}", Uuid::new_v4());
    sqlx::query("INSERT INTO users (id, name, email) VALUES ($1, 'BYOK', $1)")
      .bind(&user_id)
      .execute(&pool)
      .await
      .unwrap();
    let policy = ByokPolicy::from(&CopilotByokRuntimeConfig::default());
    let input = |name: &str| CreateByokProfileInput {
      owner: ByokOwnerInput {
        workspace_id: None,
        user_id: Some(user_id.clone()),
      },
      provider: "openai".to_string(),
      name: name.to_string(),
      description: None,
      credential: "personal-key".to_string(),
      definition: openai_definition(),
      enabled: true,
      actor_user_id: user_id.clone(),
    };
    let first = create(&pool, &[7; 32], &policy, input("mine")).await.unwrap();
    assert_eq!(first.user_id.as_deref(), Some(user_id.as_str()));
    assert_eq!(first.workspace_id, None);
    let second = create(&pool, &[7; 32], &policy, input("other")).await.unwrap();
    assert_eq!(second.sort_order, first.sort_order + 1);
    assert!(create(&pool, &[7; 32], &policy, input("mine")).await.is_err());

    let owner = ByokOwner::User(user_id.clone());
    assert_eq!(list(&pool, &owner).await.unwrap().len(), 2);
    // Nadie más ve ni borra estas claves.
    let stranger = ByokOwner::User(format!("{user_id}-other"));
    assert!(list(&pool, &stranger).await.unwrap().is_empty());
    assert!(!delete(&pool, &stranger, &first.profile_id).await.unwrap());
    assert!(delete(&pool, &owner, &first.profile_id).await.unwrap());
    assert_eq!(list(&pool, &owner).await.unwrap().len(), 1);

    // Al borrar a la persona se borran sus claves.
    sqlx::query("DELETE FROM users WHERE id = $1")
      .bind(&user_id)
      .execute(&pool)
      .await
      .unwrap();
    assert!(list(&pool, &owner).await.unwrap().is_empty());
  }
}
