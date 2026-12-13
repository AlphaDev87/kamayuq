# llm_adapter (copia de kamayuq)

Copia de `llm_adapter` 0.2.20 (crates.io), que el workspace usa en lugar del
paquete publicado (`[patch.crates-io]` en el `Cargo.toml` raíz).

## Cambios respecto del original

- `src/stream/parse.rs`, `GeminiStreamParser`: cuando Gemini manda su propio id
  en `functionCall`, los fragmentos (`ToolCallDelta`) salían con ese id pero la
  llamada se cerraba (`ToolCall`) con otro (`nombre:índice`). `llm_runtime` las
  tomaba como dos llamadas y ejecutaba las dos: la IA creaba dos páginas o
  agregaba dos veces el mismo texto. Ahora cada llamada guarda su id y se cierra
  con el mismo; las llamadas se guardan en orden de llegada.
  Test: `should_close_gemini_tool_calls_with_the_provider_id` en `src/stream/mod.rs`.

El error sigue en la última versión publicada (0.4.2). Al actualizar la
dependencia, verificar si ya está corregido antes de descartar esta copia.
