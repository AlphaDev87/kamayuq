//! Kamayuq (#33, etapa 5): cliente HTTP de la IA.
//!
//! Envuelve al cliente del adaptador para corregir pedidos que el adaptador
//! arma mal. Hoy hay una sola corrección: Gemini 3 exige `thoughtSignature` en
//! cada `functionCall` que se le reenvía en la conversación, y `llm_adapter`
//! (0.2.20) la descarta al leer la respuesta. Sin ella, el segundo paso de
//! cualquier conversación con herramientas vuelve con error 400. Google
//! documenta el valor `skip_thought_signature_validator` para estos casos.

use llm_adapter::backend::{
  BackendError, BackendHttpClient, DefaultHttpClient, HttpBody, HttpRawRequest, HttpRawResponse, HttpRequest,
  HttpResponse, HttpUploadRequest,
};
use serde_json::Value;

const GEMINI_SIGNATURE_PLACEHOLDER: &str = "skip_thought_signature_validator";

#[derive(Default)]
pub(crate) struct LlmHttpClient {
  inner: DefaultHttpClient,
}

impl LlmHttpClient {
  fn adapt(mut request: HttpRequest) -> HttpRequest {
    if request.url.contains("generateContent")
      && let HttpBody::Json(body) = &mut request.body
    {
      fill_gemini_signatures(body);
    }
    request
  }
}

fn fill_gemini_signatures(body: &mut Value) {
  let Some(contents) = body.get_mut("contents").and_then(Value::as_array_mut) else {
    return;
  };
  for content in contents {
    let Some(parts) = content.get_mut("parts").and_then(Value::as_array_mut) else {
      continue;
    };
    for part in parts {
      let Some(part) = part.as_object_mut() else { continue };
      if part.contains_key("functionCall") && !part.contains_key("thoughtSignature") {
        part.insert(
          "thoughtSignature".to_string(),
          Value::String(GEMINI_SIGNATURE_PLACEHOLDER.to_string()),
        );
      }
    }
  }
}

impl BackendHttpClient for LlmHttpClient {
  fn execute(&self, request: HttpRawRequest) -> Result<HttpRawResponse, BackendError> {
    self.inner.execute(request)
  }

  fn post_json(&self, request: HttpRequest) -> Result<HttpResponse, BackendError> {
    self.inner.post_json(Self::adapt(request))
  }

  fn put_bytes(&self, request: HttpUploadRequest) -> Result<(), BackendError> {
    self.inner.put_bytes(request)
  }

  fn post_sse(
    &self,
    request: HttpRequest,
    on_chunk: &mut dyn FnMut(&str) -> Result<(), BackendError>,
  ) -> Result<(), BackendError> {
    self.inner.post_sse(Self::adapt(request), on_chunk)
  }
}

#[cfg(test)]
mod tests {
  use serde_json::json;

  use super::*;

  #[test]
  fn gemini_function_calls_get_a_signature_and_existing_ones_are_kept() {
    let mut body = json!({
      "contents": [
        { "role": "user", "parts": [{ "text": "hola" }] },
        { "role": "model", "parts": [
          { "functionCall": { "name": "doc_read", "args": {} } },
          { "functionCall": { "name": "doc_search", "args": {} }, "thoughtSignature": "real" }
        ]},
        { "role": "user", "parts": [{ "functionResponse": { "name": "doc_read", "response": {} } }] }
      ]
    });
    fill_gemini_signatures(&mut body);
    let parts = &body["contents"][1]["parts"];
    assert_eq!(parts[0]["thoughtSignature"], GEMINI_SIGNATURE_PLACEHOLDER);
    assert_eq!(parts[1]["thoughtSignature"], "real");
    assert!(body["contents"][0]["parts"][0].get("thoughtSignature").is_none());
    assert!(body["contents"][2]["parts"][0].get("thoughtSignature").is_none());
  }
}
