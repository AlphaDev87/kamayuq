//! Kamayuq (#33, etapa 5): esquemas que Gemini entiende.
//!
//! El saneador de esquemas de `llm_adapter` para Gemini deja pasar `const`, que la
//! API rechaza, y de un `anyOf`/`oneOf` se queda solo con la primera opción: una
//! herramienta con `target: overview | frame | elements | region` solo podía pedir
//! `overview`. Acá, antes de mandar el pedido y solo para Gemini:
//!
//! - `const: x` pasa a `enum: [x]`.
//! - `exclusiveMinimum`/`exclusiveMaximum` pasan a `minimum`/`maximum`, y se quitan
//!   los campos que Gemini no conoce (rechaza el pedido entero si llega uno).
//! - Una unión de objetos pasa a un solo objeto con todos los campos. El campo que
//!   distingue las opciones (por ejemplo `kind`) queda como `enum` con todos sus
//!   valores; los demás quedan opcionales y su descripción dice para qué opción son.
//!   La herramienta valida el pedido con su esquema original y le devuelve el error
//!   al modelo si no corresponde.

use llm_adapter::{
  backend::{ChatProtocol, StructuredProtocol},
  router::{ExecutableProtocol, ExecutableRequest},
};
use serde_json::{Map, Value, json};

pub(super) fn adapt_request(protocol: ExecutableProtocol, request: ExecutableRequest) -> ExecutableRequest {
  match (protocol, request) {
    (ExecutableProtocol::Chat(ChatProtocol::GeminiGenerateContent), ExecutableRequest::Chat(mut request)) => {
      for tool in &mut request.tools {
        tool.parameters = gemini_schema(&tool.parameters);
      }
      ExecutableRequest::Chat(request)
    }
    (
      ExecutableProtocol::Structured(StructuredProtocol::GeminiGenerateContent),
      ExecutableRequest::Structured(mut request),
    ) => {
      request.schema = gemini_schema(&request.schema);
      ExecutableRequest::Structured(request)
    }
    (_, request) => request,
  }
}

pub(super) fn gemini_schema(schema: &Value) -> Value {
  match schema {
    Value::Object(object) => {
      for key in ["anyOf", "oneOf"] {
        if let Some(Value::Array(variants)) = object.get(key)
          && let Some(merged) = merge_object_variants(variants)
        {
          let mut merged = merged;
          for (other, value) in object {
            if other != key && !merged.contains_key(other) {
              adapt_key(&mut merged, object, other, value);
            }
          }
          return Value::Object(merged);
        }
      }
      let mut adapted = Map::new();
      for (key, value) in object {
        adapt_key(&mut adapted, object, key, value);
      }
      Value::Object(adapted)
    }
    Value::Array(items) => Value::Array(items.iter().map(gemini_schema).collect()),
    other => other.clone(),
  }
}

/// Campos de esquema que la API de Gemini acepta tal cual. Cualquier otro (por
/// ejemplo `exclusiveMinimum`, que zod genera con `.positive()`) hace que Gemini
/// rechace el pedido entero con un 400.
const GEMINI_FIELDS: &[&str] = &[
  "type",
  "format",
  "title",
  "description",
  "nullable",
  "enum",
  "maxItems",
  "minItems",
  "required",
  "minProperties",
  "maxProperties",
  "minLength",
  "maxLength",
  "pattern",
  "example",
  "propertyOrdering",
  "default",
  "minimum",
  "maximum",
];

/// Campos que resuelve o quita después el saneador de `llm_adapter`.
const ADAPTER_FIELDS: &[&str] = &["$schema", "$ref", "additionalProperties"];

fn adapt_key(adapted: &mut Map<String, Value>, object: &Map<String, Value>, key: &str, value: &Value) {
  match key {
    // Mapas de nombre → esquema: los nombres no son campos de esquema.
    "properties" | "$defs" | "definitions" => {
      let schemas = match value {
        Value::Object(schemas) => Value::Object(
          schemas
            .iter()
            .map(|(name, schema)| (name.clone(), gemini_schema(schema)))
            .collect(),
        ),
        other => other.clone(),
      };
      adapted.insert(key.to_string(), schemas);
    }
    "items" | "anyOf" | "oneOf" => {
      adapted.insert(key.to_string(), gemini_schema(value));
    }
    "const" => {
      adapted.insert("enum".to_string(), json!([value]));
      if !object.contains_key("type")
        && let Some(kind) = json_type(value)
      {
        adapted.insert("type".to_string(), json!(kind));
      }
    }
    // Gemini no tiene límites exclusivos: se usa el inclusivo. La herramienta
    // valida el pedido con su esquema original.
    "exclusiveMinimum" | "exclusiveMaximum" => {
      let inclusive = if key == "exclusiveMinimum" {
        "minimum"
      } else {
        "maximum"
      };
      if value.is_number() && !object.contains_key(inclusive) {
        adapted.insert(inclusive.to_string(), value.clone());
      }
    }
    key if GEMINI_FIELDS.contains(&key) || ADAPTER_FIELDS.contains(&key) => {
      adapted.insert(key.to_string(), value.clone());
    }
    _ => {}
  }
}

fn json_type(value: &Value) -> Option<&'static str> {
  Some(match value {
    Value::String(_) => "string",
    Value::Bool(_) => "boolean",
    Value::Number(number) if number.is_i64() || number.is_u64() => "integer",
    Value::Number(_) => "number",
    _ => return None,
  })
}

fn is_null_schema(schema: &Value) -> bool {
  schema.is_null() || schema.get("type").and_then(Value::as_str) == Some("null")
}

/// Une las opciones de un `anyOf`/`oneOf` si todas son objetos. Si alguna no lo es,
/// devuelve `None` y la unión queda como está.
fn merge_object_variants(variants: &[Value]) -> Option<Map<String, Value>> {
  let nullable = variants.iter().any(is_null_schema);
  let objects = variants
    .iter()
    .filter(|variant| !is_null_schema(variant))
    .map(gemini_schema)
    .collect::<Vec<_>>();
  if objects.len() < 2
    || !objects.iter().all(|variant| {
      variant.get("type").and_then(Value::as_str) == Some("object")
        && variant.get("properties").is_some_and(Value::is_object)
    })
  {
    return None;
  }

  let properties_of = |variant: &Value| variant["properties"].as_object().cloned().unwrap_or_default();
  let required_of = |variant: &Value| {
    variant
      .get("required")
      .and_then(Value::as_array)
      .map(|required| {
        required
          .iter()
          .filter_map(Value::as_str)
          .map(str::to_string)
          .collect::<Vec<_>>()
      })
      .unwrap_or_default()
  };

  // Campo que distingue las opciones: está en todas con un solo valor posible.
  let discriminator = properties_of(&objects[0])
    .into_iter()
    .map(|(name, _)| name)
    .find(|name| {
      objects.iter().all(|variant| {
        variant["properties"]
          .get(name.as_str())
          .and_then(|property| property.get("enum"))
          .and_then(Value::as_array)
          .is_some_and(|values| values.len() == 1)
      })
    });
  let value_of = |variant: &Value| -> Option<String> {
    let name = discriminator.as_ref()?;
    let value = &variant["properties"][name]["enum"][0];
    Some(value.as_str().map(str::to_string).unwrap_or_else(|| value.to_string()))
  };

  let mut properties = Map::new();
  // Para cada campo, en qué opciones aparece.
  let mut used_in: Vec<(String, Vec<String>)> = Vec::new();
  for variant in &objects {
    for (name, property) in properties_of(variant) {
      match properties.get_mut(&name) {
        Some(existing) if Some(&name) == discriminator.as_ref() => {
          if let (Some(Value::Array(values)), Some(Value::Array(more))) =
            (existing.get_mut("enum"), property.get("enum"))
          {
            for value in more {
              if !values.contains(value) {
                values.push(value.clone());
              }
            }
          }
        }
        Some(_) => {}
        None => {
          properties.insert(name.clone(), property);
        }
      }
      if let Some(value) = value_of(variant) {
        match used_in.iter_mut().find(|(field, _)| field == &name) {
          Some((_, values)) => values.push(value),
          None => used_in.push((name.clone(), vec![value])),
        }
      }
    }
  }

  // Obligatorios: los que lo son en todas las opciones.
  let mut required = required_of(&objects[0]);
  for variant in &objects[1..] {
    let other = required_of(variant);
    required.retain(|name| other.contains(name));
  }

  if let Some(discriminator) = &discriminator {
    for (name, values) in used_in {
      if &name == discriminator || values.len() == objects.len() {
        continue;
      }
      if let Some(Value::Object(property)) = properties.get_mut(&name) {
        let note = format!("Only when {discriminator} is {}.", values.join(" or "));
        let description = match property.get("description").and_then(Value::as_str) {
          Some(description) => format!("{description} {note}"),
          None => note,
        };
        property.insert("description".to_string(), Value::String(description));
      }
    }
  }

  let mut merged = Map::new();
  merged.insert("type".to_string(), json!("object"));
  merged.insert("properties".to_string(), Value::Object(properties));
  if !required.is_empty() {
    merged.insert("required".to_string(), json!(required));
  }
  if nullable {
    merged.insert("nullable".to_string(), json!(true));
  }
  Some(merged)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn const_becomes_a_single_value_enum() {
    assert_eq!(
      gemini_schema(&json!({ "type": "object", "properties": { "kind": { "type": "string", "const": "overview" } } })),
      json!({ "type": "object", "properties": { "kind": { "type": "string", "enum": ["overview"] } } })
    );
    assert_eq!(
      gemini_schema(&json!({ "const": 3 })),
      json!({ "enum": [3], "type": "integer" })
    );
  }

  #[test]
  fn object_unions_keep_every_option() {
    // Como lo genera zod-to-json-schema para doc_canvas_read.target.
    let schema = json!({
      "type": "object",
      "properties": {
        "target": {
          "anyOf": [
            { "type": "object", "properties": { "kind": { "type": "string", "const": "overview" } },
              "required": ["kind"], "additionalProperties": false },
            { "type": "object", "properties": {
                "kind": { "type": "string", "const": "frame" },
                "frame_id": { "type": "string", "minLength": 1 } },
              "required": ["kind", "frame_id"], "additionalProperties": false },
            { "type": "object", "properties": {
                "kind": { "type": "string", "const": "region" },
                "bounds": { "type": "object", "properties": { "x": { "type": "number" } } } },
              "required": ["kind", "bounds"], "additionalProperties": false }
          ],
          "description": "What to read"
        }
      },
      "required": ["target"]
    });
    let target = &gemini_schema(&schema)["properties"]["target"];
    assert_eq!(target["type"], "object");
    assert_eq!(target["description"], "What to read");
    assert_eq!(
      target["properties"]["kind"]["enum"],
      json!(["overview", "frame", "region"])
    );
    assert_eq!(target["required"], json!(["kind"]));
    assert_eq!(
      target["properties"]["frame_id"]["description"],
      "Only when kind is frame."
    );
    assert_eq!(
      target["properties"]["bounds"]["description"],
      "Only when kind is region."
    );
    assert!(target.get("anyOf").is_none());
  }

  #[test]
  fn fields_gemini_does_not_know_are_dropped() {
    // Como lo genera zod para `z.number().positive()` dentro de un objeto.
    let schema = json!({
      "type": "object",
      "properties": {
        "size": {
          "type": "object",
          "properties": {
            "width": { "type": "number", "exclusiveMinimum": 0 },
            "height": { "type": "number", "exclusiveMinimum": 0, "minimum": 1, "multipleOf": 2 },
            "exclusiveMinimum": { "type": "string" }
          },
          "additionalProperties": false
        },
        "tags": { "type": "array", "items": { "type": "string", "format": "uri" }, "uniqueItems": true }
      }
    });
    assert_eq!(
      gemini_schema(&schema),
      json!({
        "type": "object",
        "properties": {
          "size": {
            "type": "object",
            "properties": {
              "width": { "type": "number", "minimum": 0 },
              "height": { "type": "number", "minimum": 1 },
              "exclusiveMinimum": { "type": "string" }
            },
            "additionalProperties": false
          },
          "tags": { "type": "array", "items": { "type": "string", "format": "uri" } }
        }
      })
    );
  }

  #[test]
  fn nullable_and_scalar_unions_are_left_to_the_adapter() {
    let nullable = json!({ "anyOf": [{ "type": "null" }, { "type": "string" }] });
    assert_eq!(gemini_schema(&nullable), nullable);
    let one_object = json!({ "anyOf": [{ "type": "null" }, { "type": "object", "properties": {} }] });
    assert_eq!(gemini_schema(&one_object), one_object);
  }

  #[test]
  fn only_gemini_requests_change() {
    let tool_request = || {
      serde_json::from_value::<llm_adapter::core::CoreRequest>(json!({
        "model": "m",
        "messages": [],
        "tools": [{ "name": "t", "parameters": { "type": "object", "properties": { "k": { "const": "a" } } } }]
      }))
      .unwrap()
    };
    let parameters = |request: ExecutableRequest| match request {
      ExecutableRequest::Chat(request) => request.tools[0].parameters.clone(),
      _ => unreachable!(),
    };
    let gemini = adapt_request(
      ExecutableProtocol::Chat(ChatProtocol::GeminiGenerateContent),
      ExecutableRequest::Chat(tool_request()),
    );
    assert_eq!(parameters(gemini)["properties"]["k"]["enum"], json!(["a"]));
    let openai = adapt_request(
      ExecutableProtocol::Chat(ChatProtocol::OpenaiResponses),
      ExecutableRequest::Chat(tool_request()),
    );
    assert_eq!(parameters(openai)["properties"]["k"]["const"], json!("a"));
  }

  /// Devuelve los campos de esquema que Gemini no aceptaría, con su ruta.
  fn unknown_fields(schema: &Value, path: &str, found: &mut Vec<String>) {
    let Value::Object(object) = schema else { return };
    for (key, value) in object {
      let here = format!("{path}.{key}");
      match key.as_str() {
        "properties" | "$defs" | "definitions" => {
          for (name, schema) in value.as_object().into_iter().flatten() {
            unknown_fields(schema, &format!("{here}.{name}"), found);
          }
        }
        "items" => unknown_fields(value, &here, found),
        "anyOf" | "oneOf" => {
          for (index, schema) in value.as_array().into_iter().flatten().enumerate() {
            unknown_fields(schema, &format!("{here}[{index}]"), found);
          }
        }
        key if GEMINI_FIELDS.contains(&key) || ADAPTER_FIELDS.contains(&key) => {}
        _ => found.push(here),
      }
    }
  }

  /// Contrato con Gemini: las herramientas reales del chat, después del
  /// adaptador, solo traen campos que Gemini acepta. El archivo lo genera
  /// `server/src/__tests__/copilot/gemini-tool-schemas.spec.ts`.
  #[test]
  fn every_chat_tool_schema_is_accepted_by_gemini() {
    let tools: Map<String, Value> = serde_json::from_str(include_str!("tool_schemas.json")).unwrap();
    assert!(tools.len() > 10);
    let mut found = Vec::new();
    for (name, schema) in &tools {
      unknown_fields(&gemini_schema(schema), name, &mut found);
    }
    assert!(found.is_empty(), "campos que Gemini rechazaría: {found:#?}");
  }
}
