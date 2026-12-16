mod catalog;
mod contract;
mod policy;

pub(crate) use catalog::{CatalogSlot, RouteOperation, TASKS, slot, task_model, with_request_requirements};
pub use contract::{CopilotAccessProjection, CopilotExecuteInput, CopilotRouteCheckInput, CopilotTargetOverrideInput};
pub(crate) use policy::{
  AuthorizedProviderProfile, AuthorizedTargetRef, CredentialRef, ProfileSource, RouteDecision, RouteDecisionReason,
  RoutePolicyInput, TargetOverride, decide,
};
