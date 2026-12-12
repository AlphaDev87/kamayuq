//! Kamayuq (#33, etapa 5): cliente HTTP de la IA.
//!
//! Envuelve al cliente del adaptador para corregir pedidos que el adaptador
//! arma mal. Hoy hay una sola corrección: Gemini 3 exige `thoughtSignature` en
//! cada `functionCall` que se le reenvía en la conversación, y `llm_adapter`
//! (0.2.20) la descarta al leer la respuesta. Sin ella, el segundo paso de
//! cualquier conversación con herramientas vuelve con error 400. Google
//! documenta el valor `skip_thought_signature_validator` para estos casos.
//!
//! Además, si Gemini rechaza un campo de esquema que no conoce, lo aprende, lo
//! quita y reintenta (ver `provider_incidents`).

use llm_adapter::backend::{
  BackendError, BackendHttpClient, DefaultHttpClient, HttpBody, HttpRawRequest, HttpRawResponse, HttpRequest,
  HttpResponse, HttpUploadRequest,
};
use serde_json::Value;

use super::provider_incidents::{recover_gemini_rejection, strip_rejected_fields};

const GEMINI_SIGNATURE_PLACEHOLDER: &str = "skip_thought_signature_validator";

#[derive(Default)]
pub(crate) struct LlmHttpClient {
  inner: DefaultHttpClient,
}

/// Reintentos ante campos de esquema rechazados: Gemini a veces informa solo
/// algunos por pedido.
const GEMINI_SCHEMA_RETRIES: usize = 2;

impl LlmHttpClient {
  /// `:generateContent` y `:streamGenerateContent` (el chat usa el segundo).
  fn is_gemini(request: &HttpRequest) -> bool {
    request.url.contains(":generateContent") || request.url.contains(":streamGenerateContent")
  }

  fn adapt(mut request: HttpRequest) -> HttpRequest {
    if Self::is_gemini(&request)
      && let HttpBody::Json(body) = &mut request.body
    {
      fill_gemini_signatures(body);
      strip_rejected_fields(body);
    }
    request
  }

  /// Manda el pedido y, si Gemini rechaza campos de esquema nuevos, lo vuelve a
  /// mandar sin ellos. Un 400 llega antes de cualquier dato del stream, así que
  /// reintentar no duplica nada.
  fn with_schema_recovery<T>(
    request: HttpRequest,
    mut send: impl FnMut(HttpRequest) -> Result<T, BackendError>,
  ) -> Result<T, BackendError> {
    let mut request = Self::adapt(request);
    let mut retries = 0;
    loop {
      let gemini_body = match (
        &request.body,
        Self::is_gemini(&request) && retries < GEMINI_SCHEMA_RETRIES,
      ) {
        (HttpBody::Json(body), true) => Some(body.clone()),
        _ => None,
      };
      let retry = HttpRequest {
        url: request.url.clone(),
        headers: request.headers.clone(),
        body: request.body.clone(),
        timeout_ms: request.timeout_ms,
        egress_policy: request.egress_policy,
      };
      let url = request.url.clone();
      match send(request) {
        Err(BackendError::UpstreamStatus { status: 400, body })
          if gemini_body
            .as_ref()
            .is_some_and(|sent| recover_gemini_rejection(&url, sent, &body)) =>
        {
          retries += 1;
          request = Self::adapt(retry);
        }
        result => return result,
      }
    }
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
    Self::with_schema_recovery(request, |request| self.inner.post_json(request))
  }

  fn put_bytes(&self, request: HttpUploadRequest) -> Result<(), BackendError> {
    self.inner.put_bytes(request)
  }

  fn post_sse(
    &self,
    request: HttpRequest,
    on_chunk: &mut dyn FnMut(&str) -> Result<(), BackendError>,
  ) -> Result<(), BackendError> {
    Self::with_schema_recovery(request, |request| self.inner.post_sse(request, on_chunk))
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

  #[test]
  fn streaming_chat_requests_are_gemini_requests_too() {
    use llm_adapter::target::EgressPolicy;

    let request = |url: &str| HttpRequest {
      url: url.to_string(),
      headers: vec![],
      body: HttpBody::Json(json!({
        "contents": [{ "role": "model", "parts": [{ "functionCall": { "name": "doc_read", "args": {} } }] }]
      })),
      timeout_ms: None,
      egress_policy: EgressPolicy::default(),
    };
    for url in [
      "https://x/v1beta/models/gemini-3.7-flash:streamGenerateContent?alt=sse",
      "https://x/v1beta/models/gemini-3.7-flash:generateContent",
    ] {
      let HttpBody::Json(ref body) = LlmHttpClient::adapt(request(url)).body else {
        unreachable!()
      };
      assert_eq!(
        body["contents"][0]["parts"][0]["thoughtSignature"],
        GEMINI_SIGNATURE_PLACEHOLDER
      );
    }
    let HttpBody::Json(ref body) = LlmHttpClient::adapt(request("https://x/v1/chat/completions")).body else {
      unreachable!()
    };
    assert!(body["contents"][0]["parts"][0].get("thoughtSignature").is_none());
  }

  #[test]
  fn a_rejected_schema_field_is_learned_and_the_request_is_retried_without_it() {
    use llm_adapter::target::EgressPolicy;

    use super::super::provider_incidents::{TEST_LOCK, llm_take_ai_provider_incidents, reset_for_tests};

    let _guard = TEST_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    reset_for_tests();
    let request = || HttpRequest {
      url: "https://x/v1beta/models/gemini-3.7-flash:streamGenerateContent?alt=sse".to_string(),
      headers: vec![],
      body: HttpBody::Json(json!({
        "contents": [],
        "tools": [{ "functionDeclarations": [
          { "name": "doc_canvas_read", "parameters": { "type": "object", "properties": {
            "width": { "type": "number", "pattern": "x" } } } }
        ] }]
      })),
      timeout_ms: None,
      egress_policy: EgressPolicy::default(),
    };
    let rejected = r#"{"error":{"code":400,"message":"Invalid JSON payload received. Unknown name \"pattern\" at 'tools[0].function_declarations[0].parameters.properties[0].value': Cannot find field."}}"#;
    let mut sent = Vec::new();
    let result = LlmHttpClient::with_schema_recovery(request(), |request| {
      let HttpBody::Json(body) = &request.body else {
        unreachable!()
      };
      sent.push(body["tools"][0]["functionDeclarations"][0]["parameters"]["properties"]["width"].clone());
      if sent.len() == 1 {
        Err(BackendError::UpstreamStatus {
          status: 400,
          body: rejected.to_string(),
        })
      } else {
        Ok("ok")
      }
    });
    assert_eq!(result.unwrap(), "ok");
    assert_eq!(
      sent,
      vec![json!({ "type": "number", "pattern": "x" }), json!({ "type": "number" })]
    );
    assert_eq!(llm_take_ai_provider_incidents().len(), 1);

    // Si sigue fallando con lo mismo, devuelve el error sin quedarse en un ciclo.
    let mut attempts = 0;
    let result = LlmHttpClient::with_schema_recovery(request(), |_| -> Result<(), BackendError> {
      attempts += 1;
      Err(BackendError::UpstreamStatus {
        status: 400,
        body: rejected.to_string(),
      })
    });
    assert!(result.is_err());
    assert_eq!(attempts, 1);
    reset_for_tests();
  }
}
