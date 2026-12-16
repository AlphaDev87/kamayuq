# Arquitectura de la IA en Kamayuq

Decisiones del 2026-12-09, fase 2b. Issues: #33 (proveedores, permisos y BYOK), #34 (escritura), #38 (reglas).

## Punto de partida

Hasta el corte, la IA de producción pasa por **Chasqui**, un servicio aparte que AFFiNE ve como proveedor OpenAI mediante un perfil BYOK. Chasqui corrige errores de Gemini, agrega reglas y escribe en el espacio de trabajo con `affine-mcp-server` y una cuenta dedicada. Casi toda su complejidad venía de estar afuera: no sabía quién escribía y tenía que adivinarlo.

En kamayuq, la IA se integra en el servidor. Siempre se mejora lo que ya existe, sin piezas paralelas.

## Capas que ya tiene kamayuq

```
Frontend (chat, acciones sobre texto)
   │ GraphQL / streaming
   ▼
Servidor Node (packages/backend/server/src/plugins/copilot)
   · sesiones, historial, permisos, contexto del espacio de trabajo
   · herramientas: leer y buscar documentos, crear y editar, borradores
   · embeddings y búsqueda semántica (pgvector)
   ▼
Capa nativa en Rust (packages/backend/native/src/llm)
   · catálogo de prompts (assets/prompts/built-in.json)
   · ruteo: qué perfil y qué modelo atiende cada pedido (route/policy.rs)
   · adaptadores por proveedor (Gemini, Vertex, OpenAI, Anthropic, Cloudflare, FAL)
   · ciclo de herramientas modelo → herramienta → modelo (host/tool_loop)
   ▼
Proveedor (Gemini, OpenAI, Anthropic…)
```

Es la arquitectura más usada hoy: una capa de abstracción de proveedores **dentro de la app**, con un adaptador por proveedor y herramientas que se ejecutan con el usuario y sus permisos.

## Fuentes de clave

| Fuente                                                                             | Quién pone la clave                   | Estado heredado de AFFiNE   | Kamayuq                                                |
| ---------------------------------------------------------------------------------- | ------------------------------------- | --------------------------- | ------------------------------------------------------ |
| Perfil de la organización (`ProfileSource::Managed`, `copilot.providers.profiles`) | Admin del servidor                    | Solo en la nube de AFFiNE   | **Camino principal**, configurado en el panel de admin |
| BYOK personal                                                                      | Cada persona                          | No existe                   | **Siempre disponible** para cualquiera                 |
| BYOK por espacio de trabajo                                                        | Dueño o admin del espacio de trabajo  | Única opción en self-hosted | Opcional, apagado por defecto                          |
| BYOK local                                                                         | Cada persona, en la app de escritorio | Solo escritorio             | Sin cambios                                            |

### Qué clave usa cada pedido

1. La clave personal de la persona, si cargó una (después, la del espacio de trabajo).
2. La de la organización, si tiene permiso para usarla. Si además tiene claves propias, la de la organización queda **de respaldo**: se usa cuando las propias fallan (clave vencida, endpoint que no responde) antes de mostrar un error (`route/policy.rs`).
3. Si no hay ninguna: aviso claro de cómo cargar su propia clave.

### Quién puede usar la clave de la organización

Los administradores y las personas que pertenecen a la organización. Primera versión: los administradores del servidor siempre, y el resto con una marca por usuario en el admin. Después se reemplaza por roles o por un sistema de permisos en el admin.

Cómo está hecho (#33, etapas 1 y 2):

- Hay un solo modo de funcionamiento: no se distingue nube de self-hosted. Los perfiles de la organización se rutean siempre, después de la clave propia si existe (`route/policy.rs`).
- La marca es la feature de usuario `organization_ai`. En el panel de admin aparece como "Uses organization AI", en el formulario de cada cuenta. `FeatureService.canUseOrganizationAi` la consulta y siempre acepta a los administradores.
- `CapabilityRuntime.access()` manda `organization: true/false` al runtime nativo. Si es `false`, no se cargan los perfiles de la organización. Si la persona tampoco tiene clave propia, el ruteo responde `organization_ai_not_allowed`, que llega al front como `COPILOT_ORGANIZATION_AI_NOT_ALLOWED`.
- **Tareas de fondo:** embeddings, rerank y títulos de conversaciones siempre usan la organización, sin importar quién las dispare.
- **Selector de modelos:** muestra solo los modelos que algún perfil activo de la organización tiene configurados (`copilotRouteOptions`). No aparece para quien no tiene permiso.
- **Registro de uso:** el uso de la organización también queda en `ai_usage_events`, con `provider_source = 'organization'`.
- Se sacaron los niveles Standard/Premium, la cuota de mensajes y el error de cuota de AFFiNE.

### Claves personales (#33, etapa 3)

- Misma tabla que las del espacio de trabajo (`ai_workspace_byok_configs`): cada fila tiene `workspace_id` **o** `user_id`, nunca los dos (restricción `CHECK`).
- En Rust, `ByokOwner::{Workspace, User}` define de quién es la clave. Las claves personales se cifran con su propio AAD (`user_aad`), así que no se pueden mover entre dueños.
- Orden de uso: personal → espacio de trabajo → local del escritorio → organización (`ProfileSource::rank`).
- Las tareas de fondo (embeddings, rerank, títulos) nunca usan claves personales ni locales.
- GraphQL: las mismas mutaciones de BYOK sirven para los dos casos. Sin `workspaceId`, la clave es de quien hace el pedido. Para leerlas: `currentUser { byokSettings byokUsage }`.
- El uso queda registrado como `provider_source = 'byok_personal'`.
- En la app: Configuración → **Mis claves de IA**, con sesión iniciada. Es la misma pantalla que la del espacio de trabajo, sin claves locales.

### Proveedores de la organización y modelo por tarea (#33, etapa 4)

- Se configuran en el **panel de admin → Settings → AI**:
  - **Proveedores** (`copilot.providers.profiles`): proveedor, nombre, clave, endpoint opcional y modelos, elegidos del catálogo de modelos conocidos (`aiModelCatalog`, solo para admins).
  - **Modelo por tarea** (`copilot.providers.tasks`): chat, acciones de texto (incluye títulos), salida estructurada, imágenes, embeddings, rerank y transcripción. Solo se ofrecen modelos de proveedores activos que sirven para esa tarea. Sin elección, la tarea queda en **Automático**, y el admin muestra qué modelo va a usar ("Automatic (Gemini 3.7 Flash)"). Si ningún modelo activo sirve para la tarea, el selector se marca en rojo.
- **No hay modelos de fábrica** (decisión 2026-12-12). El catálogo de prompts de AFFiNE (`built-in.json`) traía un modelo fijo por prompt, elegido para su nube (el chat usaba `gpt-5.6-luna`). Ya no se usa: la IA de la organización solo usa los modelos que activó el admin.
- Ruteo (`load_managed_profiles`): primero el modelo que el admin eligió para la tarea (`route::task_model`) y después, como Automático y de respaldo, todos los modelos activos en el orden del admin. La política de ruteo descarta los que no sirven para el pedido. Un pedido con audio cuenta como transcripción.
- **Claves por espacio de trabajo** (`copilot.byok.workspaceKeys`): **apagadas por defecto**. Con la marca apagada no se usan, y la pantalla del espacio de trabajo (Integraciones → BYOK) ni siquiera aparece. Las claves de cada persona están en "Mis claves de IA".
- **Idea para más adelante** (https://github.com/AlphaDev87/kamayuq/issues/47): si un espacio necesita una clave distinta de la de la organización, en vez de reactivar esa pantalla, agregar en "Mis claves de IA" un switch "Compartir con los miembros de…", disponible solo para los dueños del espacio.
- **Selector de modelos del chat:** lista los modelos activos de la organización que sirven para chatear, con el nombre del catálogo. Por defecto, el modelo elegido para Chat o, si no hay, el primero. El id de cada opción es el del modelo. Un id que ya no está activo (o uno viejo del catálogo de fábrica, como `luna`) se ignora y se usa Automático.
- Gemini no tiene ningún modelo que sirva para **rerank** (solo OpenAI: gpt-4o-mini, gpt-4.1, gpt-5.2). Si no hay ninguno configurado, la búsqueda en documentos ordena los resultados por cercanía de embeddings (`embedding/rerank.ts`) y sigue funcionando.

### La IA escribe en el espacio de trabajo (#34)

Sin "Aplicar cambio": cada pedido trae a la persona, así que la IA aplica el cambio directo y lo limita **el permiso de esa persona** (`PermissionAccess`). Si no tiene permiso sobre un documento, la herramienta responde como si no existiera. El documento raíz del espacio de trabajo nunca se edita.

Etapa 1, páginas (`plugins/copilot/tools/doc-write.ts`):

| Herramienta                 | Qué hace                                                                                                  | Permiso                                             |
| --------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `doc_create`                | Crea una página; opcional `parent_doc_id` la anida                                                        | `Workspace.CreateDoc` (+ `Doc.Update` del padre)    |
| `doc_update`                | `replace` reescribe el cuerpo; `append` agrega al final sin tocar el resto                                | `Doc.Update`                                        |
| `doc_edit_text`             | Reemplaza un fragmento que aparece una sola vez, con su formato                                           | `Doc.Update`                                        |
| `doc_update_meta`           | Cambia el título                                                                                          | `Doc.Update`                                        |
| `doc_move`                  | Anida una página en otra (tarjeta de página enlazada al final) y opcionalmente la saca del padre anterior | `Doc.Read` de la página, `Doc.Update` de los padres |
| `doc_trash` / `doc_restore` | Papelera y recuperación                                                                                   | `Doc.Trash` / `Doc.Restore`                         |

Las ediciones que no trae `affine_doc_loader` están en `core/doc/yjs-edit.ts` (funciones puras sobre `Y.Doc`, portadas de `affine-mcp-server` para que el resultado sea el mismo que en producción) y las aplica `DocWriter`, que publica solo el cambio como el resto de las escrituras. `append` arma los bloques con el conversor nativo de Markdown y los copia con ids nuevos, así no reescribe bloques que el Markdown no representa (por ejemplo, bases de datos).

La reescritura completa (`replace`) se rechaza si la página tiene algo que el Markdown no puede volver a escribir: bloques no soportados (bases de datos, páginas incrustadas), menciones, comentarios o colores. `rewriteBlockers` en `yjs-edit.ts` hace esa revisión, y la IA cambia esas páginas de a partes, con `doc_edit_text` o con `append`.

**Menciones** (`core/doc/mentions.ts`). El conversor de Markdown solo produce enlaces web. Para mencionar una página, la IA escribe un enlace a ella: `[Título](doc:<id>)`, o `[Título](/workspace/<espacio>/<id>)`, que es la forma en que las lee. Antes de guardar, `DocWriter` convierte esos enlaces en menciones como las del `@` del editor (un espacio con el atributo `reference`). Lo hace en `doc_create`, en los dos modos de `doc_update` y en el reemplazo de `doc_edit_text`, y en todos los casos se publica una sola actualización. Si alguna página mencionada no existe, está en la papelera o quien pide el cambio no la puede leer, no se escribe nada y la IA recibe la lista de ids que fallaron. Al leer (`doc_read`), las menciones vienen sin nombre, porque el editor no lo guarda; la herramienta les agrega el título de la página.

`doc_edit_text` busca el texto tal como la IA lo lee. Las menciones se comparan por la página a la que apuntan y los enlaces comunes por su texto visible (`searchPieces` en `mentions.ts`). Antes buscaba solo en el texto plano, y una mención copiada de la lectura nunca coincidía: en staging la IA probó una docena de variantes y terminó duplicando una oración. `doc_create` devuelve la página nueva como fuente, así la respuesta del chat también la enlaza.

Etapa 2a, bases de datos (`plugins/copilot/tools/database.ts`, lógica en `core/doc/database.ts`):

| Herramienta      | Qué hace                                                                                    | Permiso      |
| ---------------- | ------------------------------------------------------------------------------------------- | ------------ |
| `db_read`        | Bases de datos de la página: id, columnas con opciones, vistas y filas (`row_id` y valores) | `Doc.Read`   |
| `db_create`      | Crea una tabla, o un tablero agrupado por una columna de selección, con sus primeras filas  | `Doc.Update` |
| `db_rows_add`    | Agrega filas                                                                                | `Doc.Update` |
| `db_rows_update` | Cambia celdas de filas existentes; un valor vacío vacía la celda                            | `Doc.Update` |
| `db_rows_delete` | Borra filas                                                                                 | `Doc.Update` |

El formato es el que guarda el editor y el que escribe `affine-mcp-server` en producción: cada fila es un párrafo hijo del bloque `affine:database`, el título de la fila es su texto, y el resto de los valores está en `prop:cells`. Diferencias con producción:

- Cada llamada se aplica entera o no se aplica. `DocWriter.editDatabase` no publica nada si una fila falla.
- Las columnas se buscan sin distinguir mayúsculas ni espacios.
- Una opción de selección se reutiliza aunque cambien las mayúsculas, y si no existe se crea.
- Si la página tiene varias bases de datos y la IA no dice cuál, la herramienta le pide que pregunte.
- `db_read` devuelve hasta 2000 filas por base (500 por defecto), en vez de 1000.

Los valores van como texto: las fechas como `YYYY-MM-DD`, guardadas al mediodía UTC para que se vean el mismo día en cualquier zona horaria. En el título y en las columnas de texto, `[Título](doc:<id>)` crea una mención, con la misma validación que en las páginas. Límites: 40 columnas, 200 opciones por columna, 200 filas por llamada. Las columnas "creado por" y "fecha de creación" son de solo lectura.

Etapa 2b, columnas, opciones y vistas (mismas reglas: todo o nada, permiso `Doc.Update`):

| Herramienta        | Qué hace                                                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `db_column_add`    | Agrega una columna, visible en todas las vistas                                                                                                                                      |
| `db_column_update` | Renombra la columna; agrega, renombra, colorea, reordena y quita opciones. Las opciones quitadas también salen de las filas, y la respuesta dice cuántas filas cambiaron             |
| `db_column_delete` | Borra la columna con sus valores. No borra la columna de títulos ni la que agrupa un tablero; las vistas que filtraban u ordenaban por ella quedan sin filtro ni orden y se informan |
| `db_view_add`      | Agrega una tabla, o un tablero agrupado por una columna de selección                                                                                                                 |
| `db_view_update`   | Renombra la vista, cambia la agrupación del tablero, oculta o muestra columnas                                                                                                       |
| `db_view_delete`   | Borra una vista; la última no se puede borrar                                                                                                                                        |

Las columnas, opciones y vistas guardadas como objetos simples, como en documentos más viejos, se convierten a `Y.Map` antes de cambiarlas. Para reordenar las opciones se vuelven a crear, porque un `Y.Map` no se puede mover. El tipo de una columna no se puede cambiar.

**Carpetas y páginas recientes** (`plugins/copilot/tools/organize.ts`, lógica en `core/doc/folders.ts`). Cuando la persona pide una "carpeta", la IA crea una carpeta de la barra lateral ("Organizar"), no una página que contenga a las otras. Las carpetas se guardan en `db$<espacio>$folders`, con el formato de la tabla `folders` del frontend: cada registro es un mapa de primer nivel con `id`, `parentId`, `type`, `data` e `index`. La clave de orden usa el mismo formato que la app (`fractional-indexing` más un sufijo al azar), y un registro borrado conserva solo el id y la marca `$$DELETED`.

| Herramienta       | Qué hace                                                             | Permiso                                        |
| ----------------- | -------------------------------------------------------------------- | ---------------------------------------------- |
| `folder_list`     | Carpetas con su carpeta madre y sus páginas                          | `Workspace.Organize.Read`                      |
| `folder_create`   | Crea una carpeta, opcionalmente dentro de otra y con páginas         | `Workspace.Sync` (+ `Doc.Read` de las páginas) |
| `folder_update`   | Renombra la carpeta, agrega y saca páginas                           | `Workspace.Sync` (+ `Doc.Read`)                |
| `folder_delete`   | Borra la carpeta y sus subcarpetas; las páginas no se tocan          | `Workspace.Sync`                               |
| `doc_list_recent` | Páginas editadas en los últimos días, de la más nueva a la más vieja | `Doc.Read` de cada una                         |

Solo se listan y se agregan páginas que la persona puede ver y que no están en la papelera.

**Confirmación.** Si la persona nombra las páginas, la IA hace el cambio directo. Si las páginas salen de una descripción ("las que estuvimos trabajando", "las de pruebas"), primero las busca, las lista por título y pide confirmación antes de cambiar nada. Lo decidimos después de que la IA eligiera páginas de más al agrupar.

**Enlaces en las respuestas.** La IA enlaza páginas con `[Título](doc:<id>)`, tanto en documentos como en el chat. En el chat (`components/text-renderer.ts`, `linkPagesInAnswer`), esos enlaces se convierten en la URL de la página dentro del espacio actual, y `docLinkBaseURLMiddleware` los vuelve menciones. Antes eran enlaces relativos que llevaban a `/chat`. La respuesta se arma en un espacio aparte que no conoce las páginas reales, así que `registerLinkedPages` les crea una ficha ahí; sin ella, la mención se pinta tachada como página borrada. El título visible sale de la página real. El clic se engancha a cada editor nuevo de la respuesta y abre la página en vista previa. La mención (ícono y título) la dibuja React con `reactToLit`: `useAISpecs` devuelve esos portales y el panel lateral y la página `/chat` los montan; antes se descartaban y la mención quedaba vacía. Si la persona pide un enlace, la IA responde con la mención; el prompt le prohíbe inventar limitaciones de la interfaz o dar rutas sueltas.

**Colecciones, etiquetas e íconos** (`plugins/copilot/tools/organize.ts`, lógica en `core/doc/organize.ts`). Se guardan con el formato de la app:

- Etiquetas: en el documento raíz, `meta.properties.tags.options` (`id`, `value`, `color`, fechas). Cada página de `meta.pages` guarda en `tags` los ids de sus etiquetas.
- Colecciones: en el documento raíz, `setting.collections`, con `id`, `name`, `rules` y `allowList` (las páginas agregadas a mano). La IA no toca las reglas: `collection_list` avisa con `has_rules` si la colección también suma páginas por filtros.
- Íconos: en `db$<espacio>$explorerIcon`, el registro `doc:<id>` con `{ type: 'emoji', unicode }`, como el selector de íconos de la app.

| Herramienta         | Qué hace                                                                   | Permiso                                        |
| ------------------- | -------------------------------------------------------------------------- | ---------------------------------------------- |
| `tag_list`          | Etiquetas con su color y sus páginas                                       | `Workspace.Organize.Read`                      |
| `doc_tags_update`   | Agrega y saca etiquetas de una página, por nombre; crea las que no existen | `Doc.Update` de la página                      |
| `doc_icon_update`   | Pone un emoji como ícono de la página, o se lo saca                        | `Doc.Update` de la página                      |
| `collection_list`   | Colecciones con sus páginas                                                | `Workspace.Organize.Read`                      |
| `collection_create` | Crea una colección, opcionalmente con páginas                              | `Workspace.Sync` (+ `Doc.Read` de las páginas) |
| `collection_update` | Renombra la colección, agrega y saca páginas                               | `Workspace.Sync` (+ `Doc.Read`)                |
| `collection_delete` | Borra la colección; las páginas no se tocan                                | `Workspace.Sync`                               |

Sacarle una etiqueta a una página no la borra del espacio. Una etiqueta se busca por nombre sin distinguir mayúsculas; si no existe, se crea con el color pedido o con uno al azar. El título de la página se sigue cambiando con `doc_update_meta`.

**Registro de cambios** (`runtime/tool-changes.ts`, tabla `ai_tool_changes`). Cada herramienta de escritura (`WRITE_TOOLS`) deja una fila cuando corre: quién la pidió, espacio, sesión, herramienta, sobre qué actuó (`doc_id`, `folder_id`, `collection_id` o `parent_doc_id`), resultado (`success` o `error`), tipo de error (por ejemplo `Tag Update Failed`, sin el mensaje) y duración. No guarda texto: ni el pedido, ni el contenido, ni los nombres. Los tokens de cada pedido ya quedan en `ai_usage_events` con la misma sesión, así que no se duplican. Si guardar el registro falla, la herramienta sigue igual. Reemplaza las tablas `chat_requests` y `acciones` de la base `chasqui`. Una herramienta de escritura nueva se agrega a `WRITE_TOOLS`; el test `tool-changes.spec.ts` falla si un nombre de esa lista no es una herramienta.

## Reglas e instrucciones

- **Instrucciones base:** fijas en el prompt del chat. Dicen lo que la IA puede hacer técnicamente y no se pueden pisar.
- **Reglas de la organización:** texto libre que se edita en el **panel de admin**, no en una página del espacio de trabajo. Se agrega después de las instrucciones base y se aplica al chat, a las acciones sobre selección y a los borradores.

### Cómo funcionan las reglas (#38)

- Se guardan en `copilot.rules` (admin → Settings → AI → "AI rules"), con un tope de 8000 caracteres. Es un ajuste definido en TypeScript (`plugins/copilot/config.ts`), como `exa`. El runtime nativo ignora las claves que no conoce.
- `PromptService` (`finish` y `renderSession`) las suma al final del **mensaje de sistema**, dentro de `<organization_rules>` y con una frase que da prioridad a las instrucciones anteriores. Se leen en cada pedido, así que un cambio vale desde el siguiente, sin desplegar.
- No se aplican a las tareas internas ni a las de formato fijo (`PROMPTS_WITHOUT_RULES` en `prompt/rules.ts`): transcripción, resumen estructurado de reuniones, título de la conversación y resumen del historial. Los prompts de imagen no tienen mensaje de sistema y tampoco las reciben.
- Test: `__tests__/copilot/ai-rules.spec.ts`.
- Más adelante: reglas por espacio de trabajo o por rol, sumadas a las generales.

## Acciones de la IA

- Las herramientas internas corren en el ciclo de herramientas del servidor (`runtime/tool-runtime.ts`), sobre `DocWriter` y los servicios de documentos y bases de datos. No usan MCP.
- La IA aplica los cambios **directo**, sin confirmación ni "Aplicar cambio": esos pasos solo existían para que Chasqui identificara a la persona.
- Lo único que limita lo que puede hacer son **los permisos de la persona** (`PermissionAccess`), que se van a extender más adelante.
- Queda un registro de cada pedido y de cada cambio, sin el texto: los tokens de cada pedido en `ai_usage_events` y cada cambio (quién, qué, resultado, tiempo) en `ai_tool_changes`.

## Proveedores

- Gemini primero, después OpenAI y Anthropic. Agregar un proveedor = agregar o arreglar su adaptador en Rust.
- Errores que tapaba Chasqui (vistos en el modo compatible con OpenAI) y cómo quedaron con el adaptador Gemini propio (#33, etapa 5):
  - **Esquemas con `const` y uniones de objetos:** `copilot/gemini_schema.rs` los adapta antes de mandarlos, tanto en herramientas como en salida estructurada. `const` pasa a `enum` de un valor. Un `anyOf`/`oneOf` de objetos se aplana en uno solo: el campo que los distingue pasa a `enum` y los campos de una sola variante dicen en su descripción cuándo van.
  - **`thought_signature`:** `llm_adapter` 0.2.20 la descarta en las llamadas a herramientas, y Gemini 3 rechaza el paso siguiente sin ella. `llm/http_client.rs` envuelve el cliente HTTP y completa la firma con `skip_thought_signature_validator`, el valor que Google documenta para estos casos. Todo el código de IA usa ese cliente (`LlmHttpClient`), no `DefaultHttpClient`. Si una versión nueva del adaptador conserva la firma real, la corrección no la pisa.
  - **Prueba de claves:** usa 1024 tokens (`PROBE_MAX_TOKENS`). Los modelos que piensan gastaban los 8 o 16 tokens anteriores antes de contestar.
  - **Embeddings:** se mandan en lotes de 100 textos, el máximo de Gemini.
  - **`doc_compose`:** `tool-runtime.ts` ahora pasa `appendMessages`, así el modelo recibe el pedido de la persona y no solo "Write an article about this".
- Tests con los pedidos reales grabados por Chasqui (`chasqui-agent/test/fixtures/affine-0.27.4/`).

### Por qué producción no fallaba y staging sí

Chasqui le habla a Gemini por su puerta compatible con OpenAI (`/v1beta/openai`), que acepta JSON Schema estándar y descarta por su cuenta lo que no entiende. Kamayuq usa la API nativa (`generateContent`), que es estricta: un solo campo que no conoce (por ejemplo `exclusiveMinimum`, que zod genera con `.positive()` en `doc_canvas_read`) y rechaza el pedido entero con 400. Por eso la adaptación de esquemas es nuestra responsabilidad, y por eso tiene contrato, corrección automática y aviso.

### Cambios del proveedor: contrato, corrección automática y aviso (#33)

Tres capas, de la más temprana a la más tardía:

1. **Contrato en CI.** `copilot/gemini_schema.rs` deja solo los campos que Gemini acepta (lista `GEMINI_FIELDS`), convierte `exclusiveMinimum`/`exclusiveMaximum` en `minimum`/`maximum` y `const` en `enum`. El test del servidor `gemini-tool-schemas.spec.ts` guarda los esquemas reales de todas las herramientas del chat en `copilot/tool_schemas.json`, y el test de Rust `every_chat_tool_schema_is_accepted_by_gemini` los pasa por el adaptador. Si una herramienta nueva trae algo que Gemini no acepta, el PR no pasa. Al cambiar una herramienta: `UPDATE_TOOL_SCHEMAS=1` en ese test del servidor y volver a correr los de Rust. No gasta llamadas a Gemini.
2. **Corrección automática.** Si igual Gemini rechaza un campo de esquema (porque dejó de aceptar uno que hoy acepta), `llm/http_client.rs` lee el 400 (`Unknown name "x" at 'tools[…]…'`), agrega el campo a la lista de rechazados (`llm/provider_incidents.rs`), lo quita y reintenta el mismo pedido al mismo modelo, hasta dos veces. Desde ese momento se quita en todos los pedidos. La lista vive en la tabla `ai_provider_incidents` y se carga al arrancar. Solo cuesta una llamada extra cuando ocurre.
3. **Aviso.** `plugins/copilot/incidents.ts` vacía la cola de incidentes cada 15 s: los guarda en `ai_provider_incidents`, los escribe en el log (`AiProviderIncident`, warn si se corrigió solo, error si no) y manda el mail `AiProviderIncident` a los administradores (si el mail no está configurado, queda registrado como no enviado). El admin los muestra en Settings → AI → Provider incidents.

Lo que no se puede corregir solo: que Gemini empiece a **exigir** algo nuevo (como pasó con `thought_signature`). Eso se detecta igual (400 con `Invalid JSON payload` o `thought_signature`), el pedido pasa al siguiente modelo habilitado si lo hay, y queda el incidente "Needs a fix" con el detalle. Los 400 por el contenido (por ejemplo, demasiados tokens) no son incidentes.

Cuando aparece un incidente corregido solo, hay que llevar la corrección al código (sacar el campo de `GEMINI_FIELDS`) para que quede probada por el contrato.

Agregar otro proveedor con API estricta sigue el mismo patrón: su adaptador de esquemas, su archivo de contrato y su lectura de rechazos en `provider_incidents.rs`.

Ojo: los pedidos a Gemini se reconocen por `:generateContent` y `:streamGenerateContent` en la URL. Hasta este cambio se buscaba `generateContent` en minúscula y el chat (que usa `streamGenerateContent`) no recibía la corrección de `thought_signature`.

### Copia corregida de `llm_adapter`

El lector de streaming de Gemini de `llm_adapter` (0.2.20, y sigue igual en
0.4.2) emitía los fragmentos de cada llamada a herramienta con el id de Gemini
pero la cerraba con otro (`nombre:índice`). `llm_runtime` las tomaba como dos
llamadas y ejecutaba ambas: la IA creaba dos páginas o agregaba dos veces el
mismo texto. Se corrigió en el origen, en una copia de la biblioteca en
`packages/backend/native/vendor/llm_adapter` (usada con `[patch.crates-io]`);
el cambio y su test están en su `KAMAYUQ.md`. Al actualizar la dependencia,
revisar si el arreglo ya está publicado antes de quitar la copia.

## Lo que no hacemos, y por qué

- **Gateway aparte** (LiteLLM Proxy, Portkey, Cloudflare AI Gateway): con una sola app sería volver a tener un Chasqui. Si hacen falta muchos modelos sin escribir adaptadores, OpenRouter habla el formato de OpenAI y se carga como un perfil más.
- **MCP para las herramientas internas:** MCP es para que IAs _externas_ usen la app. Kamayuq ya expone un servidor MCP por espacio de trabajo (`/api/workspaces/<id>/mcp`, solo lectura). Sumarle escritura queda para la fase de IA.
