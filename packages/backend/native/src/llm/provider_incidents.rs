//! Kamayuq (#33): incidentes del proveedor y corrección automática.
//!
//! La API nativa de Gemini rechaza el pedido entero (400) si un esquema trae un
//! campo que no conoce. `copilot/gemini_schema.rs` ya deja solo los campos que
//! Gemini acepta hoy; esto cubre el caso de que Gemini deje de aceptar alguno
//! sin aviso:
//!
//! 1. El cliente HTTP ve el 400 y lee qué campos rechazó (`Unknown name "x" at
//!    'tools[0].function_declarations[1].parameters…'`).
//! 2. Los agrega a la lista de campos rechazados, los quita del pedido y lo
//!    reintenta. Desde ahí se quitan en todos los pedidos.
//! 3. Deja un incidente en la cola. El servidor la vacía, lo guarda en la base
//!    (de ahí vuelve a cargar la lista al arrancar), lo escribe en el log, avisa
//!    por mail y lo muestra en el admin.
//!
//! Si Gemini rechaza la estructura del pedido por otra cosa (por ejemplo, empieza
//! a exigir un campo nuevo), no hay corrección posible: el pedido falla como antes
//! y queda el incidente con el detalle para corregir el código.

use std::{
  collections::{HashSet, VecDeque},
  sync::{LazyLock, Mutex, RwLock},
};

use napi_derive::napi;
use serde_json::Value;

/// Incidentes en espera de que el servidor los lea. Si nadie los lee, se
/// descartan los más viejos.
const MAX_QUEUED: usize = 200;
const DETAIL_LIMIT: usize = 2000;

pub(crate) const SCHEMA_FIELD_REJECTED: &str = "schema_field_rejected";
pub(crate) const REQUEST_REJECTED: &str = "request_rejected";

static REJECTED_FIELDS: LazyLock<RwLock<HashSet<String>>> = LazyLock::new(Default::default);
static QUEUE: LazyLock<Mutex<VecDeque<AiProviderIncident>>> = LazyLock::new(Default::default);

#[napi(object)]
#[derive(Clone, Debug, PartialEq)]
pub struct AiProviderIncident {
  pub provider: String,
  pub model: Option<String>,
  /// `schema_field_rejected` (se corrigió solo) o `request_rejected` (hay que
  /// corregir el código).
  pub kind: String,
  pub field: Option<String>,
  pub tool: Option<String>,
  pub auto_fixed: bool,
  /// Respuesta del proveedor, recortada.
  pub detail: String,
  /// Milisegundos desde 1970.
  pub occurred_at: i64,
}

/// Campos que Gemini rechazó alguna vez. El servidor la carga desde la base al
/// arrancar.
#[napi(catch_unwind)]
pub fn llm_set_gemini_rejected_fields(fields: Vec<String>) {
  let mut rejected = REJECTED_FIELDS.write().unwrap_or_else(|error| error.into_inner());
  rejected.clear();
  rejected.extend(fields);
}

/// Devuelve y vacía la cola de incidentes.
#[napi(catch_unwind)]
pub fn llm_take_ai_provider_incidents() -> Vec<AiProviderIncident> {
  QUEUE
    .lock()
    .unwrap_or_else(|error| error.into_inner())
    .drain(..)
    .collect()
}

fn rejected_fields() -> HashSet<String> {
  REJECTED_FIELDS
    .read()
    .unwrap_or_else(|error| error.into_inner())
    .clone()
}

fn push_incident(incident: AiProviderIncident) {
  let mut queue = QUEUE.lock().unwrap_or_else(|error| error.into_inner());
  if queue.len() >= MAX_QUEUED {
    queue.pop_front();
  }
  queue.push_back(incident);
}

/// Quita los campos rechazados de los esquemas de un pedido a Gemini.
pub(crate) fn strip_rejected_fields(body: &mut Value) {
  let fields = rejected_fields();
  if fields.is_empty() {
    return;
  }
  if let Some(tools) = body.get_mut("tools").and_then(Value::as_array_mut) {
    for tool in tools {
      let Some(declarations) = tool.get_mut("functionDeclarations").and_then(Value::as_array_mut) else {
        continue;
      };
      for declaration in declarations {
        for key in ["parameters", "parametersJsonSchema"] {
          if let Some(schema) = declaration.get_mut(key) {
            strip_schema(schema, &fields);
          }
        }
      }
    }
  }
  if let Some(config) = body.get_mut("generationConfig") {
    for key in ["responseSchema", "responseJsonSchema"] {
      if let Some(schema) = config.get_mut(key) {
        strip_schema(schema, &fields);
      }
    }
  }
}

fn strip_schema(schema: &mut Value, fields: &HashSet<String>) {
  match schema {
    Value::Object(object) => {
      object.retain(|key, _| !fields.contains(key));
      for (key, value) in object.iter_mut() {
        match key.as_str() {
          // Mapas de nombre → esquema: los nombres no son campos.
          "properties" | "$defs" | "definitions" => {
            if let Value::Object(schemas) = value {
              for schema in schemas.values_mut() {
                strip_schema(schema, fields);
              }
            }
          }
          "items" | "anyOf" | "oneOf" | "allOf" | "not" | "additionalProperties" => strip_schema(value, fields),
          _ => {}
        }
      }
    }
    Value::Array(items) => {
      for item in items {
        strip_schema(item, fields);
      }
    }
    _ => {}
  }
}

/// Un campo rechazado dentro de un esquema, con la herramienta que lo traía.
#[derive(Debug, PartialEq)]
struct RejectedField {
  field: String,
  tool: Option<String>,
}

/// Lee los `Unknown name "x" at 'ruta'` de un 400 de Gemini. Solo cuenta los que
/// están dentro de un esquema (herramientas o salida estructurada).
fn rejected_schema_fields(message: &str, request: &Value) -> Vec<RejectedField> {
  let mut found = Vec::<RejectedField>::new();
  let mut rest = message;
  while let Some(start) = rest.find("Unknown name \"") {
    rest = &rest[start + "Unknown name \"".len()..];
    let Some(end) = rest.find('"') else { break };
    let field = rest[..end].to_string();
    rest = &rest[end + 1..];
    let path = rest
      .strip_prefix(" at '")
      .and_then(|after| after.find('\'').map(|end| &after[..end]))
      .unwrap_or_default();
    let in_schema = (path.starts_with("tools[") && path.contains(".parameters"))
      || path.starts_with("generation_config.response_schema")
      || path.starts_with("generation_config.response_json_schema");
    if !in_schema {
      continue;
    }
    let tool = tool_name(path, request);
    if !found.iter().any(|seen| seen.field == field && seen.tool == tool) {
      found.push(RejectedField { field, tool });
    }
  }
  found
}

/// `tools[0].function_declarations[1].…` → nombre de esa herramienta en el pedido.
fn tool_name(path: &str, request: &Value) -> Option<String> {
  let index = |prefix: &str| -> Option<usize> {
    let start = path.find(prefix)? + prefix.len();
    let end = path[start..].find(']')? + start;
    path[start..end].parse().ok()
  };
  let tool = index("tools[")?;
  let declaration = index("function_declarations[")?;
  request["tools"][tool]["functionDeclarations"][declaration]["name"]
    .as_str()
    .map(str::to_string)
}

/// El 400 es por la estructura del pedido (no por el contenido del usuario).
fn is_structural(message: &str) -> bool {
  message.contains("Invalid JSON payload received") || message.contains("thought_signature")
}

fn error_message(body: &str) -> String {
  serde_json::from_str::<Value>(body)
    .ok()
    .and_then(|value| value["error"]["message"].as_str().map(str::to_string))
    .unwrap_or_else(|| body.to_string())
}

/// `…/models/gemini-3.7-flash:streamGenerateContent?alt=sse` → `gemini-3.7-flash`.
fn model_from_url(url: &str) -> Option<String> {
  let start = url.find("/models/")? + "/models/".len();
  let end = url[start..].find(':')? + start;
  Some(url[start..end].to_string())
}

fn truncate(text: &str) -> String {
  if text.len() <= DETAIL_LIMIT {
    return text.to_string();
  }
  let mut end = DETAIL_LIMIT;
  while !text.is_char_boundary(end) {
    end -= 1;
  }
  format!("{}…", &text[..end])
}

fn now_ms() -> i64 {
  chrono::Utc::now().timestamp_millis()
}

/// Ante un 400 de Gemini: si son campos de esquema nuevos, los aprende, deja el
/// incidente y devuelve `true` para reintentar. Si es otro rechazo de
/// estructura, deja el incidente y devuelve `false`.
pub(crate) fn recover_gemini_rejection(url: &str, request: &Value, body: &str) -> bool {
  let message = error_message(body);
  if !is_structural(&message) {
    return false;
  }
  let model = model_from_url(url);
  let known = rejected_fields();
  let new_fields = rejected_schema_fields(&message, request)
    .into_iter()
    .filter(|rejected| !known.contains(&rejected.field))
    .collect::<Vec<_>>();
  if new_fields.is_empty() {
    push_incident(AiProviderIncident {
      provider: "gemini".to_string(),
      model,
      kind: REQUEST_REJECTED.to_string(),
      field: None,
      tool: None,
      auto_fixed: false,
      detail: truncate(&message),
      occurred_at: now_ms(),
    });
    return false;
  }
  {
    let mut rejected = REJECTED_FIELDS.write().unwrap_or_else(|error| error.into_inner());
    for item in &new_fields {
      rejected.insert(item.field.clone());
    }
  }
  for item in new_fields {
    push_incident(AiProviderIncident {
      provider: "gemini".to_string(),
      model: model.clone(),
      kind: SCHEMA_FIELD_REJECTED.to_string(),
      field: Some(item.field),
      tool: item.tool,
      auto_fixed: true,
      detail: truncate(&message),
      occurred_at: now_ms(),
    });
  }
  true
}

#[cfg(test)]
pub(crate) fn reset_for_tests() {
  REJECTED_FIELDS.write().unwrap().clear();
  QUEUE.lock().unwrap().clear();
}

#[cfg(test)]
pub(crate) static TEST_LOCK: Mutex<()> = Mutex::new(());

#[cfg(test)]
mod tests {
  use serde_json::json;

  use super::*;

  // El 400 real que devolvió Gemini en staging el 2026-12-12.
  pub(crate) const GEMINI_400: &str = r#"{
    "error": {
      "code": 400,
      "message": "Invalid JSON payload received. Unknown name \"exclusiveMinimum\" at 'tools[0].function_declarations[1].parameters.properties[3].value.properties[0].value': Cannot find field.\nInvalid JSON payload received. Unknown name \"exclusiveMinimum\" at 'tools[0].function_declarations[1].parameters.properties[3].value.properties[1].value': Cannot find field.",
      "status": "INVALID_ARGUMENT"
    }
  }"#;

  fn request() -> Value {
    json!({
      "tools": [{ "functionDeclarations": [
        { "name": "doc_read", "parameters": { "type": "object" } },
        { "name": "doc_canvas_read", "parameters": { "type": "object", "properties": {
          "bounds": { "type": "object", "properties": {
            "width": { "type": "number", "exclusiveMinimum": 0 },
            "exclusiveMinimum": { "type": "number", "exclusiveMinimum": 0 }
          } }
        } } }
      ] }],
      "generationConfig": { "responseSchema": { "type": "string", "exclusiveMinimum": 1 } }
    })
  }

  #[test]
  fn reads_the_rejected_fields_and_their_tool() {
    let message = error_message(GEMINI_400);
    assert_eq!(
      rejected_schema_fields(&message, &request()),
      vec![RejectedField {
        field: "exclusiveMinimum".to_string(),
        tool: Some("doc_canvas_read".to_string()),
      }]
    );
    assert_eq!(
      model_from_url("https://x/v1beta/models/gemini-3.7-flash:streamGenerateContent?alt=sse"),
      Some("gemini-3.7-flash".to_string())
    );
  }

  #[test]
  fn learns_the_field_strips_it_and_queues_an_incident() {
    let _guard = TEST_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    reset_for_tests();
    let url = "https://x/v1beta/models/gemini-3.7-flash:generateContent";
    assert!(recover_gemini_rejection(url, &request(), GEMINI_400));

    let mut body = request();
    strip_rejected_fields(&mut body);
    let bounds = &body["tools"][0]["functionDeclarations"][1]["parameters"]["properties"]["bounds"]["properties"];
    assert_eq!(bounds["width"], json!({ "type": "number" }));
    // Una propiedad que se llama igual que el campo no se borra.
    assert_eq!(bounds["exclusiveMinimum"], json!({ "type": "number" }));
    assert_eq!(body["generationConfig"]["responseSchema"], json!({ "type": "string" }));

    let incidents = llm_take_ai_provider_incidents();
    assert_eq!(incidents.len(), 1);
    assert_eq!(incidents[0].kind, SCHEMA_FIELD_REJECTED);
    assert_eq!(incidents[0].field.as_deref(), Some("exclusiveMinimum"));
    assert_eq!(incidents[0].tool.as_deref(), Some("doc_canvas_read"));
    assert_eq!(incidents[0].model.as_deref(), Some("gemini-3.7-flash"));
    assert!(incidents[0].auto_fixed);
    assert!(llm_take_ai_provider_incidents().is_empty());

    // Si vuelve a rechazar un campo que ya se quita, no se puede corregir solo.
    assert!(!recover_gemini_rejection(url, &request(), GEMINI_400));
    let incidents = llm_take_ai_provider_incidents();
    assert_eq!(incidents[0].kind, REQUEST_REJECTED);
    assert!(!incidents[0].auto_fixed);
    reset_for_tests();
  }

  #[test]
  fn other_structural_rejections_are_reported_and_user_errors_are_not() {
    let _guard = TEST_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    reset_for_tests();
    let url = "https://x/v1beta/models/gemini-3.7-flash:generateContent";
    let signature =
      r#"{"error":{"code":400,"message":"Function call is missing a thought_signature in functionCall parts."}}"#;
    assert!(!recover_gemini_rejection(url, &request(), signature));
    let too_long = r#"{"error":{"code":400,"message":"The input token count exceeds the maximum."}}"#;
    assert!(!recover_gemini_rejection(url, &request(), too_long));
    let incidents = llm_take_ai_provider_incidents();
    assert_eq!(incidents.len(), 1);
    assert_eq!(incidents[0].kind, REQUEST_REJECTED);
    assert!(incidents[0].detail.contains("thought_signature"));
    reset_for_tests();
  }
}
