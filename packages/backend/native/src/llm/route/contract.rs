#[derive(Clone)]
#[napi_derive::napi(object)]
pub struct CopilotAccessProjection {
  /// Puede usar los perfiles de la organización (clave del servidor).
  pub organization: bool,
  /// Puede usar sus claves personales.
  pub user_byok: bool,
  pub server_byok: bool,
  pub local_byok: bool,
}

#[derive(Clone)]
#[napi_derive::napi(object)]
pub struct CopilotTargetOverrideInput {
  pub profile_id: String,
  pub model_id: String,
}

#[derive(Clone)]
#[napi_derive::napi(object)]
pub struct CopilotRouteCheckInput {
  pub slot: String,
  pub built_in_route_id: Option<String>,
  pub workspace_id: Option<String>,
  pub user_id: Option<String>,
  pub local_lease_id: Option<String>,
  pub access: CopilotAccessProjection,
  pub managed_target_id: Option<String>,
  pub target_override: Option<CopilotTargetOverrideInput>,
}

#[derive(Clone)]
#[napi_derive::napi(object)]
pub struct CopilotExecuteInput {
  pub slot: String,
  pub built_in_route_id: Option<String>,
  pub workspace_id: Option<String>,
  pub user_id: Option<String>,
  pub local_lease_id: Option<String>,
  pub access: CopilotAccessProjection,
  pub managed_target_id: Option<String>,
  pub target_override: Option<CopilotTargetOverrideInput>,
  #[napi(ts_type = "unknown")]
  pub request: serde_json::Value,
}
