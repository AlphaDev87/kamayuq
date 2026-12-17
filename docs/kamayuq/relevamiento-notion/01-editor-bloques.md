# Notion: el editor y los bloques (relevamiento, diciembre 2026)

Relevamiento hecho sobre el centro de ayuda oficial (notion.com/help), el changelog (notion.com/releases), la referencia de la API (developers.notion.com) y algunas fuentes de terceros cuando la ayuda oficial no cubre el tema. Todo lo que no se pudo confirmar en una fuente está marcado **(sin confirmar)**. Lo que viene solo de terceros está marcado **(fuente de terceros)**.

Contexto de versiones: la última versión estable numerada es Notion 3.8 (13/10/2026). Los cambios de editor más relevantes de 2026 son el bloque Tabs y el Heading 4 (Notion 3.4, marzo 2026), el bloque HTML (Notion 3.6, julio 2026), el historial de versiones renovado (3.8) y los Custom Blocks en beta (diciembre 2026).

---

## 1. Modelo "todo es un bloque"

Fuentes: https://www.notion.com/help/what-is-a-block · https://www.notion.com/help/writing-and-editing-basics · https://www.notion.com/help/keyboard-shortcuts

### 1.1 Qué es un bloque

- Cada pieza de contenido de una página es un bloque: una línea de texto, una imagen, una tabla, un embed, una fila de tabla, un video. Una página es una pila de bloques en cualquier orden.
- Una página también es un bloque: puede vivir dentro de otra página (sub-página) y tiene hijos.
- En la API, varios tipos pueden tener hijos (anidamiento): viñetas, numeradas, to-do, toggle, cita, callout, columna, títulos desplegables, bloque sincronizado, tabla, página, base de datos, párrafo, notas de reunión, plantilla. Fuente: https://developers.notion.com/reference/block
- Desde el 22/10/2026 el menú del bloque muestra quién lo creó y quién lo editó por última vez (fuente de terceros: https://matthiasfrank.de/en/notion-updates/).

### 1.2 El asa ⋮⋮ (block handle)

- Aparece en el margen izquierdo al pasar el mouse sobre un bloque.
- **Arrastrar**: mueve el bloque. Unas guías azules muestran dónde va a caer. Soltarlo a la derecha de otro bloque crea columnas; soltarlo "corrido" debajo de otro lo anida.
- **Clic**: abre el menú de acciones del bloque.
- **Option/Alt + arrastrar**: duplica en lugar de mover.
- El drag & drop también funciona con filas de tabla, tarjetas de tablero y galería, y páginas del sidebar.
- Se puede arrastrar un bloque o una página a la Papelera del sidebar para borrarlo.

### 1.3 Menú de acciones del bloque (clic en ⋮⋮, clic derecho, o `Cmd/Ctrl + /`)

| Acción                          | Detalle                                                                                                                                                                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Turn into (convertir en)        | Cambia el tipo: viñeta → to-do, texto → título, etc. También convierte un bloque en página. Desde 08/2024 cualquier bloque se puede convertir en página de una base de datos usando una plantilla, dejando un link en su lugar (fuente de terceros). |
| Color                           | Color de texto o de fondo. Solo en algunos tipos (texto, archivos, bookmarks, etc.).                                                                                                                                                                 |
| Copy link to block              | Copia un link-ancla al bloque.                                                                                                                                                                                                                       |
| Duplicate                       | Copia exacta (`Cmd/Ctrl + D` con el bloque seleccionado).                                                                                                                                                                                            |
| Move to                         | Mueve el bloque a otra página del workspace (`/moveto`).                                                                                                                                                                                             |
| Delete                          | Borra (también Backspace/Delete con el bloque seleccionado).                                                                                                                                                                                         |
| Comment                         | Comentario sobre el bloque.                                                                                                                                                                                                                          |
| Suggest edits                   | Propone un cambio en el bloque.                                                                                                                                                                                                                      |
| Edit with AI / Ask AI           | Acciones de Notion AI sobre el bloque.                                                                                                                                                                                                               |
| Conteo de palabras y caracteres | Aparece al seleccionar bloques; desde 09/2026 cuenta solo la selección. El conteo de la página entera está en `•••`.                                                                                                                                 |
| List format                     | En numeradas: números, letras o romanos (ver 2.3).                                                                                                                                                                                                   |
| Wrap code / Caption             | En bloques de código.                                                                                                                                                                                                                                |

### 1.4 Anidar e indentar

- `Tab` indenta (anida bajo el bloque anterior), `Shift + Tab` desanida.
- También se anida arrastrando con ⋮⋮ hasta que la guía azul quede corrida.
- En móvil la barra de edición tiene botones de indentar/desindentar.

### 1.5 Seleccionar varios bloques

- Arrastrar desde el margen izquierdo o derecho de la página selecciona bloques enteros (selección "de caja").
- Arrastrar desde dentro de un bloque selecciona texto parcial a través de varios bloques (no funciona en Firefox).
- `Esc` mientras editás: selecciona el bloque actual (otra vez `Esc` limpia la selección).
- `Cmd/Ctrl + A`: la primera vez selecciona el bloque donde está el cursor (presionando de nuevo amplía, **sin confirmar** cuántos niveles).
- Flechas: cambian de bloque seleccionado. `Shift + ↑/↓`: amplía la selección.
- `Shift + clic`: rango de bloques. `Cmd + Shift + clic` (Mac) / `Alt + Shift + clic` (Win): agrega o quita un bloque suelto.
- `Enter` con un bloque seleccionado: vuelve a editar su texto.
- `Cmd/Ctrl + Shift + ↑/↓`: mueve los bloques seleccionados.
- En móvil: doble tap para seleccionar texto y arrastrar para incluir otros bloques.

### 1.6 Duplicar, mover, copiar link

- Duplicar: menú ⋮⋮ → Duplicate, `/duplicate`, `Cmd/Ctrl + D`, o `Option/Alt + arrastrar`.
- Mover a otra página: ⋮⋮ → Move to, `/moveto`, o arrastrar el bloque sobre una página del sidebar (**sin confirmar** en la ayuda actual).
- Link a bloque: ⋮⋮ → Copy link to block. Se puede pegar en otra página de Notion, Slack, mail, etc.; abre la página posicionada en ese bloque.
- Desde 08/2026 hay una "developer bar" para copiar IDs de página, base y bloque (https://www.notion.com/releases).

---

## 2. Catálogo de bloques

Fuentes principales: https://www.notion.com/help/writing-and-editing-basics · https://www.notion.com/help/keyboard-shortcuts · https://developers.notion.com/reference/block · artículos específicos citados en cada fila.

### 2.1 Tabla resumen

| Bloque                                  | Para qué sirve                                                                   | Cómo se crea                                                                                                               | Reglas o detalles                                                                                                                                                                                                                                                      |
| --------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Texto (párrafo)                         | Texto común                                                                      | Escribir; `/text`, `/plain`; `Cmd+Opt+0` / `Ctrl+Shift+0`                                                                  | Admite formato inline, color, hijos (anidado). `Shift+Enter` = salto de línea dentro del mismo bloque.                                                                                                                                                                 |
| Página (sub-página)                     | Página hija dentro de la actual                                                  | `/page`; `Cmd+Opt+9` / `Ctrl+Shift+9` (convierte la línea actual en página); `+` o `[[` → "Add new sub-page"               | Aparece en el sidebar bajo la página padre.                                                                                                                                                                                                                            |
| Título 1, 2, 3, 4                       | Estructura                                                                       | `#`/`##`/`###` + espacio; `/h1` `/h2` `/h3` (o `/#`, `/##`, `/###`); `Cmd+Opt+1..3` / `Ctrl+Shift+1..3`. H4 solo desde `/` | H4 agregado en marzo 2026 (Notion 3.4). No hay H5/H6. No hay atajo Markdown para H4 (fuente de terceros).                                                                                                                                                              |
| Título desplegable (toggle heading) 1–4 | Título que pliega el contenido de abajo                                          | ⋮⋮ → Turn into → Toggle heading 1/2/3 (y 4 desde 2026)                                                                     | Funciona sobre títulos o texto. Estado abierto/cerrado manual; no hay estado por defecto.                                                                                                                                                                              |
| Lista con viñetas                       | Lista                                                                            | `*`, `-` o `+` + espacio; `/bullet`; `Cmd+Opt+5` / `Ctrl+Shift+5`                                                          | Anidable.                                                                                                                                                                                                                                                              |
| Lista numerada                          | Lista ordenada                                                                   | `1.`, `a.` o `i.` + espacio; `/num`; `Cmd+Opt+6` / `Ctrl+Shift+6`                                                          | Formatos: números, letras, romanos. Por defecto alternan por nivel (1 → a → i). Se cambia en ⋮⋮ → List format y afecta a hermanos y descendientes. La API expone `list_start_index` (número inicial) en el primer ítem; cómo se cambia desde la UI: **sin confirmar**. |
| To-do (checkbox)                        | Tareas                                                                           | `[]` (o `[]` + espacio); `/todo`; `Cmd+Opt+4` / `Ctrl+Shift+4`                                                             | `Cmd/Ctrl + Enter` tilda/destilda. Desde 08/2025 el checkbox se puede colorear desde ⋮⋮ (fuente de terceros). Tachado al marcar: **sin confirmar** en la ayuda.                                                                                                        |
| Toggle (lista desplegable)              | Contenido plegable                                                               | `>` + espacio; `/toggle`; `Cmd+Opt+7` / `Ctrl+Shift+7`                                                                     | `Cmd+Opt+T` / `Ctrl+Alt+T` expande o cierra todos los toggles (la ayuda de "basics" dice que no se puede; la página de atajos sí lo lista).                                                                                                                            |
| Cita (quote)                            | Cita destacada                                                                   | `"` + espacio; `/quote`                                                                                                    | Admite hijos y color.                                                                                                                                                                                                                                                  |
| Callout                                 | Recuadro destacado con icono                                                     | `/callout`                                                                                                                 | Icono: emoji, emoji custom, icono nativo o archivo; desde 08/2024 puede ir sin icono. Admite hijos (cualquier bloque, incluidos títulos, que aparecen en la tabla de contenidos). Color "Default" = fondo blanco con borde gris claro.                                 |
| Divisor                                 | Línea horizontal                                                                 | `---`; `/div`                                                                                                              | Se mueve como cualquier bloque.                                                                                                                                                                                                                                        |
| Código                                  | Código con resaltado                                                             | ` ``` ` (**sin confirmar** en la ayuda oficial); `/code`; `Cmd+Opt+8` / `Ctrl+Shift+8`                                     | Ver 2.4.                                                                                                                                                                                                                                                               |
| Ecuación de bloque                      | Fórmula LaTeX (KaTeX)                                                            | `/math`, `/latex`, "Block equation"                                                                                        | Ver 2.5.                                                                                                                                                                                                                                                               |
| Ecuación inline                         | Fórmula dentro del texto                                                         | `$$fórmula$$`; `Cmd/Ctrl + Shift + E`; `/equation`; botón √x                                                               | Ver 2.5.                                                                                                                                                                                                                                                               |
| Tabla simple                            | Tabla sin base de datos                                                          | `/table`                                                                                                                   | Ver 2.6.                                                                                                                                                                                                                                                               |
| Columnas                                | Diseño en columnas                                                               | Arrastrar un bloque a la derecha de otro                                                                                   | Ver 2.7.                                                                                                                                                                                                                                                               |
| Tabs                                    | Pestañas dentro de la página                                                     | `/tabs`                                                                                                                    | Ver 2.8. Marzo 2026.                                                                                                                                                                                                                                                   |
| Tabla de contenidos                     | Índice de títulos                                                                | `/toc`                                                                                                                     | Ver 2.9.                                                                                                                                                                                                                                                               |
| Migas de pan (breadcrumb)               | Muestra la ruta de la página                                                     | `/bread`                                                                                                                   | Sin configuración (en la API es un objeto vacío).                                                                                                                                                                                                                      |
| Botón                                   | Ejecuta acciones                                                                 | `/button`, `/bt` (atajo de dos letras desde 06/2026)                                                                       | Ver 2.10.                                                                                                                                                                                                                                                              |
| Botón de plantilla (template)           | Versión vieja del botón                                                          | `/template` (legado)                                                                                                       | Reemplazado por Buttons en marzo 2023; la API dejó de permitir crearlos el 27/03/2023. Puede seguir apareciendo en workspaces viejos (fuente de terceros).                                                                                                             |
| Bloque sincronizado                     | Mismo contenido en varios lugares                                                | ⋮⋮ → Turn into → Synced block                                                                                              | Ver 2.11.                                                                                                                                                                                                                                                              |
| Enlace a página (link to page)          | Bloque que apunta a otra página                                                  | `/link`; `+` → Link to page                                                                                                | A diferencia de la mención, hace que la página enlazada aparezca como sub-página en el sidebar.                                                                                                                                                                        |
| Imagen                                  | Imagen                                                                           | `/image`; arrastrar; pegar                                                                                                 | Ver 2.12.                                                                                                                                                                                                                                                              |
| Video                                   | Video subido o embebido                                                          | `/video`                                                                                                                   | Ver 2.12.                                                                                                                                                                                                                                                              |
| Audio                                   | Audio subido o embebido                                                          | `/audio`                                                                                                                   | Ver 2.12.                                                                                                                                                                                                                                                              |
| Archivo                                 | Adjunto                                                                          | `/file`; arrastrar                                                                                                         | Ver 2.12.                                                                                                                                                                                                                                                              |
| PDF                                     | PDF embebido                                                                     | `/pdf`                                                                                                                     | Solo `.pdf`.                                                                                                                                                                                                                                                           |
| Bookmark                                | Tarjeta con título, descripción y URL                                            | `/book`, `/bookmark`; pegar URL → "Paste as bookmark"                                                                      |                                                                                                                                                                                                                                                                        |
| Embed                                   | Contenido de otra app en iframe                                                  | `/embed`; atajos `/tweet`, `/maps`, `/drive`, etc.; pegar URL → "Create embed"                                             | Más de 1.900 dominios vía Iframely. Ver 2.13.                                                                                                                                                                                                                          |
| HTML                                    | HTML/CSS/JS interactivo en iframe sandbox                                        | `/html`; subir un `.html`; pedirlo a Notion AI                                                                             | Notion 3.6 (01/07/2026). Bloquea llamadas de red externas. No hay artículo de ayuda oficial; hay contradicciones sobre si se puede pegar el código directamente (fuente de terceros). En la API es un `embed` con un archivo `.html`.                                  |
| Link preview                            | Vista previa enriquecida de un link de app integrada (GitHub, Slack, Zoom, etc.) | Pegar URL → "Paste as preview"                                                                                             | En la API es solo de lectura (no se puede crear).                                                                                                                                                                                                                      |
| Mermaid                                 | Diagramas desde texto                                                            | Bloque de código con lenguaje Mermaid                                                                                      | Ver 2.4.                                                                                                                                                                                                                                                               |
| Base de datos inline / vista enlazada   | Bases dentro de la página                                                        | `/table view`, `/board`, etc.; `/da` (inline), `/lv` (vista enlazada)                                                      | Fuera del alcance de este documento.                                                                                                                                                                                                                                   |
| Notas de reunión (meeting notes)        | Transcripción, resumen y action items de una reunión                             | `/meet` (**sin confirmar**); Notion Notetaker (12/2026)                                                                    | En la API, `meeting_notes` (antes `transcription`), no se crea con los endpoints genéricos.                                                                                                                                                                            |
| Bloque de IA                            | Genera contenido con Notion AI                                                   | `/ai` (fuente de terceros)                                                                                                 | Desde 08/2025 usa todo el workspace, la web y Slack como contexto (fuente de terceros).                                                                                                                                                                                |
| Agente embebido                         | Un Custom Agent dentro de un doc                                                 | Notion 3.7 (15/09/2026)                                                                                                    | Todos los que ven la página pueden usarlo.                                                                                                                                                                                                                             |
| Custom block (beta)                     | Bloque interactivo hecho con código, con datos vivos de Notion                   | `/custom`                                                                                                                  | Ver 2.14. Diciembre 2026.                                                                                                                                                                                                                                              |

### 2.2 Inline (no son bloques; se insertan dentro del texto)

| Elemento                       | Cómo                                                                                        | Detalle                                                                                                                                                                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mención de persona o grupo     | `@nombre`; `/mention`                                                                       | Notifica a la persona. Al pasar el mouse sobre un grupo muestra hasta 10 miembros. Si la persona no tiene acceso a la página, no recibe la notificación.                                                                               |
| Mención de página              | `@título`, `[[título`, `+título`                                                            | Link inline que se actualiza si cambia el título y crea un backlink. No aparece en el sidebar. `[[` muestra primero las opciones de enlazar; `+` muestra primero las de crear. Ambos permiten "Add new sub-page" y "Add new page in…". |
| Fecha                          | `@hoy`, `@tomorrow`, `@yesterday`, `@<fecha>`; `/date`                                      | Timestamp inline. Desde 02/2026 formatos: completo, corto, ISO, relativo (en Language & region) (fuente de terceros).                                                                                                                  |
| Recordatorio                   | `@remind <fecha/hora>`; `/reminder`                                                         | Ver 4.4.                                                                                                                                                                                                                               |
| Emoji                          | `:` + nombre (**sin confirmar**); `/emoji`; selector del sistema `Ctrl+Cmd+Space` / `Win+.` | Emoji custom con `+` en el selector.                                                                                                                                                                                                   |
| Mención de link (link mention) | Pegar URL → "Paste as mention"                                                              | Muestra icono, fuente y título; vista previa al hover. Funciona mejor con páginas públicas; con cookies bloqueadas puede no renderizar.                                                                                                |
| Ecuación inline                | `$$…$$`                                                                                     | Ver 2.5.                                                                                                                                                                                                                               |
| `Esc`                          | En el menú @                                                                                | Cierra el menú para escribir un `@` literal.                                                                                                                                                                                           |

### 2.3 Listas: reglas

- Numeradas: el formato se puede fijar por nivel desde ⋮⋮ → List format (números / letras / romanos). Fuente: anuncio de @NotionHQ (07/2021) https://twitter.com/NotionHQ/status/1415011093810876418 y https://uno.notion.vip/enhanced-block-formatting-and-a-bolstered-mobile-experience-in-notion-2-11/
- Desde 02/2026 se pueden poner listas con viñetas dentro de celdas de tabla simple (fuente de terceros).

### 2.4 Bloque de código y Mermaid

Fuentes: https://www.notion.com/help/code-blocks · https://developers.notion.com/reference/block · https://www.koru.do/en/blog/mermaid-diagrams-in-notes-apps (terceros)

- **Lenguaje**: clic en el nombre arriba a la izquierda, escribir y Enter. Lista según la API (más de 70): abap, arduino, bash, basic, c, clojure, coffeescript, c++, c#, css, dart, diff, docker, elixir, elm, erlang, flow, fortran, f#, gherkin, glsl, go, graphql, groovy, haskell, html, java, javascript, json, julia, kotlin, latex, less, lisp, livescript, lua, makefile, markdown, markup, matlab, mermaid, nix, objective-c, ocaml, pascal, perl, php, plain text, powershell, prolog, protobuf, python, r, reason, ruby, rust, sass, scala, scheme, scss, shell, sql, swift, typescript, vb.net, verilog, vhdl, visual basic, webassembly, xml, yaml, java/c/c++/c#.
- **Wrap code**: botón arriba a la derecha (o desde `•••`, ⋮⋮ o clic derecho) para ajustar líneas largas.
- **Copy**: botón arriba a la derecha.
- **Caption**: texto descriptivo debajo; el botón no lo ven los usuarios con permiso "Can view".
- Números de línea: **sin confirmar** (la ayuda no los menciona).
- **Mermaid**: elegir lenguaje Mermaid. Selector de vista: Code / Preview / Split (fuente de terceros). Desde 08/2025 usa el motor de layout Elk, aplicado también a diagramas existentes (fuente de terceros). Versión de Mermaid antigua: algunas funciones como `classDef` se ignoran; no hay tema global; el diagrama no puede ser más ancho que el bloque; al exportar a PDF sale la vista activa (fuente de terceros). Notion AI puede generar diagramas Mermaid (08/2024, terceros).

### 2.5 Ecuaciones (KaTeX)

Fuente: https://www.notion.com/help/math-equations

- **Bloque**: `/math` o "Block equation". Se edita clic adentro; `Cmd/Ctrl + Enter` confirma.
- **Inline**: `$$fórmula$$`, o `Cmd/Ctrl + Shift + E`, o seleccionar texto y botón √x (convierte la selección).
- Edición inline: clic en la ecuación abre el input con vista en vivo. Con flechas, el input se abre al pasar el cursor por la ecuación y se cierra si seguís en la misma dirección.
- "Turn into" de un bloque que contiene una ecuación inline la convierte en ecuación de bloque.
- Renderizado con KaTeX (subconjunto grande de LaTeX). Soporta `\ce` y `\pu` (mhchem).
- `align` no está soportado; usar `aligned`.
- Copiar una ecuación inline pega su código LaTeX.

### 2.6 Tabla simple (no base de datos)

Fuente: https://www.notion.com/help/columns-headings-and-dividers · https://www.notion.com/help/guides/simple-tables-vs-databases

- `/table`. Encabezado de fila o columna con el ícono de seis puntos de la primera celda (sombreado).
- **Combinar celdas** (desde 05/2026): seleccionar un rectángulo → Merge cells; conserva el contenido de la celda superior izquierda y vacía el resto. Unmerge devuelve celdas vacías.
- Fit to page width desde ⋮⋮.
- `Cmd/Ctrl + R` rellena a la derecha, `Cmd/Ctrl + D` rellena hacia abajo.
- **Límite**: no se puede pegar en varias celdas a la vez.
- `•••` → Turn into database la convierte en base (filtros, orden, tipos de propiedad).
- API: el ancho de la tabla se fija al crearla.

### 2.7 Columnas

Fuente: https://www.notion.com/help/columns-headings-and-dividers

- Se crean arrastrando un bloque con ⋮⋮ al costado de otro. Tantas columnas como entren a lo ancho.
- Redimensionar: arrastrar la guía gris vertical entre columnas. (API: `width_ratio` 0–1.)
- Quitar: arrastrar el contenido arriba/abajo hasta que la guía azul cubra todo el ancho. Columna vacía: ⋮⋮ → Delete.
- Móvil: las columnas se apilan (la derecha queda debajo de la izquierda). La ayuda se contradice sobre tablets.
- API: una lista de columnas necesita al menos 2 columnas con al menos un hijo cada una.
- Color de fondo de columna: **sin confirmar**.
- No hay alineación de texto (izquierda/centro/derecha); el truco oficial es usar columnas con una línea vacía.

### 2.8 Tabs

Fuentes: https://alternativeto.net/news/2026/3/notion-3-4-adds-dashboard-sidebar-revamp-tabs-block-page-archiving-and-presentation-mode · https://www.notion4teachers.com/blog/how-to-use-tabs-in-notion · https://developers.notion.com/reference/block (todas de terceros salvo la API; no hay artículo en la ayuda oficial)

- `/tabs` crea un bloque con tres pestañas (Tab 1, Tab 2, Tab 3).
- Pestañas: agregar, borrar, reordenar, renombrar, ponerles icono. Cada pestaña admite cualquier contenido (to-dos, tablas, bases).
- Tabs dentro de tabs.
- "Display as": Texto e icono / Solo texto / Solo icono (abril 2026).
- Disponible en todos los planes.
- API: tipo `tab`; cada pestaña es un párrafo (texto = etiqueta, icono = icono de la pestaña, hijos = contenido).
- No confundir con las pestañas de vistas de base de datos ni con el layout "Tabbed" de páginas de base.

### 2.9 Tabla de contenidos

Fuente: https://www.notion.com/help/columns-headings-and-dividers

- Bloque: `/toc`. Toma los títulos de la página; los títulos indentados quedan afuera. Se edita editando los títulos.
- El color se aplica a toda la tabla, no por entrada.
- Los títulos de bases inline no aparecen (truco: poner un título arriba).
- Los títulos dentro de callouts sí aparecen.
- **TOC flotante de página**: aparece a la derecha por defecto cuando la página tiene 2 o más títulos; se apaga en `•••` → Appearance & layout. No disponible en wiki home pages.

### 2.10 Botón

Fuente: https://www.notion.com/help/buttons

- `/button`, nombre + emoji, una o más acciones encadenadas, Done. Edición con ⚙️.
- Acciones:
  - **Insert blocks**: arriba o abajo del botón, o al principio o final de la página.
  - **Add page to**: crea página en una base y setea propiedades.
  - **Edit pages in**: edita páginas/propiedades de una base.
  - **Send notification to**: hasta 20 personas, o una propiedad Persona, con mensaje opcional.
  - **Send mail to**: desde Gmail conectado (planes pagos). Solo quien conectó Gmail puede editar el botón. Demora hasta 2 minutos. CC/BCC, nombre visible y reply-to.
  - **Send webhook**: POST HTTP (planes pagos).
  - **Send Slack notification to**: Plus, Business, Enterprise.
  - **Show confirmation**.
  - **Open page or URL**: página existente, página creada por el botón o link.
  - **Define variables**: variables a partir de menciones y fórmulas.
- Menciones (`@`) y fórmulas (`∑`) solo en acciones; fórmulas no en Insert blocks, Open page/URL ni Slack.
- Permisos: crear, editar y hacer clic requiere Full access o Can edit en la página; si la acción toca otra página o base, edición en el destino; abrir página, lectura.
- Un botón que andaba se rompe si falta la base/propiedad o vence la conexión de Gmail/Slack.
- Efecto confeti en botones de página (12/2025, terceros).

### 2.11 Bloque sincronizado

Fuentes: https://www.notion.com/help/synced-blocks · https://developers.notion.com/reference/block

- Seleccionar bloques → ⋮⋮ → Turn into → Synced block → ícono de copiar → pegar donde se quiera.
- El encabezado marca "ORIGINAL" en la página donde se creó, cuántas otras páginas lo contienen y permite ir a ellas.
- Editar cualquier instancia cambia todas. Mientras se edita se ve un borde.
- Sin acceso a la página original no se ve el contenido (se puede pedir acceso). Para editar una copia hace falta acceso de edición al original.
- **Unsync**: `•••` → Unsync en una copia (la independiza) o Unsync all en el original. Los links internos siguen funcionando.
- **Caso borde**: con más de 10 copias, "Unsync all" o borrar el original **elimina todas las copias** y Deshacer no las recupera. Recomendado desincronizar una por una.
- Desde 06/2026 se pueden copiar y pegar entre páginas y entre workspaces, respetando accesos (fuente de terceros).
- API: el original tiene `synced_from: null`; la API no permite actualizar el contenido sincronizado.

### 2.12 Medios: imagen, video, audio, archivo, PDF

Fuente: https://www.notion.com/help/images-files-and-media

- Formatos: imágenes HEIC, ICO, JPEG/JPG, PNG, TIF/TIFF, GIF, SVG, WEBP; documentos PDF y MD; audio MP3, WAV, OGG; video MP4; embeds de YouTube, Vimeo y otros.
- **Tamaño de archivo**: plan Free 5 MB por archivo y 512 MB de almacenamiento total del workspace; planes pagos hasta 5 GB por archivo.
- **Imagen**: subir, URL o Unsplash. Arrastrar a la página, a una tarjeta, galería o propiedad Files & media. Redimensionar arrastrando los bordes. `•••` → Crop image (con máscaras de forma). Pantalla completa con `•••` → Full screen o Espacio. "Original" abre a tamaño real. Alt text en `•••` → Alt text (se ve un rótulo ALT). Link en la imagen (`•••`/⋮⋮ → Add link) a URL o página de Notion, sin crear backlink.
- **Video/Audio**: Upload (o arrastrar) → reproductor propio; Embed link → URL de servicio. La reproducción depende del navegador/SO; algunos MP4 con compresión no soportada no se ven.
- **Archivo**: `/file` → Upload o Embed link.
- **Comunes a medios**: alineación izquierda/centro/derecha (oculta si ya ocupa el ancho máximo), caption, descarga (ícono arriba a la derecha), Replace, comentar, borrar.
- Imagen demasiado grande para mostrarse: subirla como archivo.

### 2.13 Embeds, bookmarks y menús de pegado de URL

Fuente: https://www.notion.com/help/embed-and-connect-other-apps · https://www.notion.com/help/create-links-and-backlinks

- Más de 1.900 dominios vía Iframely (Iframely y la app embebida pueden recibir la IP del lector).
- Bloques preconfigurados: File, Image, PDF, Video, CodePen, Loom, Miro, Tweet, Google Drive, Google Maps, Figma, GitHub Gist, Framer, InVision, Typeform, Whimsical, etc.
- Al pegar una URL aparece un menú: **Paste as mention**, **Paste as bookmark**, **Create embed**, **Paste as preview** (apps integradas), o dejarla como URL.
- Redimensionar embed arrastrando las barras laterales; "Original"/View Original abre la fuente; Replace.
- Casos borde: sitios que bloquean iframes muestran "Failed to Load"; embeds que exigen login externo no funcionan en las apps de escritorio y móvil.

### 2.14 Custom blocks (beta, diciembre 2026)

Fuente: https://www.notion.com/help/custom-blocks · https://www.notion.com/releases

- Tres tipos: custom block (en una página), custom view (pestaña de base), custom page (página completa).
- `/custom`; se construyen con Notion AI, con un agente de código (Claude Code, Codex) o a mano con la CLI `ntn`.
- Solo Business y Enterprise con Workers activado. Crear/editar en desktop y web; en móvil solo se ven.
- Corren en sandbox con los permisos del lector; el lector aprueba los accesos declarados antes de cargar.

---

## 3. Menús y atajos

### 3.1 Menú de barra `/`

Fuente: https://www.notion.com/help/keyboard-shortcuts · https://www.notion.com/help/writing-and-editing-basics

- `/` + tipo de bloque lo inserta; `/` + acción la aplica (`/delete`, `/duplicate`, `/moveto`); `/` + color cambia el color del bloque (`/red`, `/blue`…).
- Primero muestra los bloques recientes y frecuentes.
- `Esc` lo cierra; no se puede desactivar.
- No existe en móvil (allá se usa la barra arriba del teclado y el botón `+`).
- Comandos documentados: `/text` `/plain` `/page` `/bullet` `/num` `/todo` `/toggle` `/div` `/quote` `/h1` `/#` `/h2` `/##` `/h3` `/###` `/link` `/mention` `/date` `/reminder` `/equation` `/emoji` `/image` `/pdf` `/book` `/video` `/audio` `/code` `/file` `/embed` `/duplicate` `/moveto` `/delete` `/toc` `/button` `/template` `/bread` `/math` `/latex` `/table` `/tweet` `/maps` `/drive` `/tabs` `/html` `/custom`.
- Atajos de dos letras (06/2026, terceros): `/lv` vista enlazada, `/bt` botón, `/da` base inline.

### 3.2 Menú `@`, `[[` y `+`

- `@` + persona (notifica), página (link inline + backlink), fecha ("tomorrow"), `@remind` + fecha (recordatorio).
- `[[` y `+`: enlazar página, crear sub-página ("+ Add new sub-page") o crear página en otro lugar ("↗ Add new page in…").

### 3.3 Atajos Markdown

Fuente: https://www.notion.com/help/keyboard-shortcuts

| Escribís                                  | Obtenés                                                  |
| ----------------------------------------- | -------------------------------------------------------- |
| `**texto**`                               | negrita                                                  |
| `*texto*`                                 | itálica                                                  |
| `` `texto` ``                             | código inline                                            |
| `~texto~`                                 | tachado                                                  |
| `$$texto$$`                               | ecuación inline                                          |
| `*`, `-`, `+` + espacio (inicio de línea) | viñeta                                                   |
| `[]`                                      | to-do                                                    |
| `1.`, `a.`, `i.` + espacio                | numerada                                                 |
| `#`, `##`, `###` + espacio                | H1, H2, H3                                               |
| `>` + espacio                             | **toggle** (no cita)                                     |
| `"` + espacio                             | cita                                                     |
| `---`                                     | divisor                                                  |
| ` ``` `                                   | bloque de código (**sin confirmar** en la ayuda oficial) |

### 3.4 Atajos de teclado más importantes

Fuente: https://www.notion.com/help/keyboard-shortcuts (en Mac `Cmd`, en Windows/Linux `Ctrl`)

**Navegación**

| Acción                            | Mac                 | Windows/Linux         |
| --------------------------------- | ------------------- | --------------------- |
| Buscar en la página               | Cmd+F               | Ctrl+F                |
| Buscar / saltar a página reciente | Cmd+P o Cmd+K       | Ctrl+P o Ctrl+K       |
| Copiar URL de la página           | Cmd+L               | Ctrl+L                |
| Atrás / adelante                  | Cmd+[ / Cmd+]       | Ctrl+[ / Ctrl+]       |
| Subir un nivel en la jerarquía    | Cmd+Shift+U         | Ctrl+Shift+U          |
| Nueva página                      | Cmd+N               | Ctrl+N                |
| Nueva ventana                     | Cmd+Shift+N         | Ctrl+Shift+N          |
| Nueva pestaña / reabrir cerrada   | Cmd+T / Cmd+Shift+T | Ctrl+T / Ctrl+Shift+T |
| Modo oscuro/claro                 | Cmd+Shift+L         | Ctrl+Shift+L          |
| Zoom                              | Cmd+ + / Cmd+ -     | Ctrl+ + / Ctrl+ -     |

**Formato**

| Acción                           | Mac                   | Windows/Linux            |
| -------------------------------- | --------------------- | ------------------------ |
| Negrita / itálica / subrayado    | Cmd+B / Cmd+I / Cmd+U | Ctrl+B / Ctrl+I / Ctrl+U |
| Tachado                          | Cmd+Shift+S           | Ctrl+Shift+S             |
| Código inline                    | Cmd+E                 | Ctrl+E                   |
| Ecuación inline                  | Cmd+Shift+E           | Ctrl+Shift+E             |
| Link                             | Cmd+K                 | Ctrl+K                   |
| Pegar URL sobre selección = link | Cmd+V                 | Ctrl+V                   |
| Comentario                       | Cmd+Shift+M           | Ctrl+Shift+M             |
| Repetir último color             | Cmd+Shift+H           | Ctrl+Shift+H             |
| Salto de línea en el bloque      | Shift+Enter           | Shift+Enter              |
| Indentar / desindentar           | Tab / Shift+Tab       | Tab / Shift+Tab          |
| Convertir tipo de bloque 0–9     | Cmd+Option+0..9       | Ctrl+Shift+0..9          |

Mapa de números: 0 texto, 1 H1, 2 H2, 3 H3, 4 to-do, 5 viñeta, 6 numerada, 7 toggle, 8 código, 9 página. Advertencia oficial: en Windows, `Ctrl+Shift` puede chocar con atajos del sistema.

**Bloques**

| Acción                                                                                         | Mac                 | Windows/Linux                                              |
| ---------------------------------------------------------------------------------------------- | ------------------- | ---------------------------------------------------------- |
| Seleccionar bloque actual / limpiar                                                            | Esc                 | Esc                                                        |
| Menú de editar/cambiar bloque                                                                  | Cmd+/               | Ctrl+/                                                     |
| Duplicar bloques seleccionados                                                                 | Cmd+D               | Ctrl+D                                                     |
| Mover bloques seleccionados                                                                    | Cmd+Shift+flechas   | Ctrl+Shift+flechas                                         |
| Expandir/cerrar todos los toggles                                                              | Cmd+Option+T        | Ctrl+Alt+T                                                 |
| "Activar" bloque (abrir página, tildar to-do, abrir toggle, pantalla completa de imagen/embed) | Cmd+Enter           | Ctrl+Enter                                                 |
| Duplicar arrastrando                                                                           | Option+arrastrar    | Alt+arrastrar                                              |
| Pantalla completa de imagen                                                                    | Espacio             | Espacio                                                    |
| Deshacer / rehacer                                                                             | Cmd+Z / Cmd+Shift+Z | Ctrl+Z / Ctrl+Y (**sin confirmar**, no figura en la ayuda) |

Desde 08/2025 hay atajos nuevos de navegación/edición y `Cmd/Ctrl + /` los lista (fuente de terceros).

---

## 4. Formato inline, comentarios, sugerencias, menciones y recordatorios

### 4.1 Formato de texto inline

Fuentes: https://www.notion.com/help/writing-and-editing-basics · https://www.notion.com/help/customize-and-style-your-content · https://developers.notion.com/reference/block

- Al seleccionar texto aparece una barra flotante: Turn into, negrita, itálica, subrayado, tachado, código, ecuación (√x), link, color (A), comentar, reaccionar, Ask AI, etc. (la composición exacta de la barra: **sin confirmar**).
- **Colores**: 10 opciones por cada eje: Default, Gray, Brown, Orange, Yellow, Green, Blue, Purple, Pink, Red, tanto para texto como para fondo (resaltado). Es decir, 9 colores de texto + 9 de fondo + default. Se aplican al texto seleccionado (menú A) o al bloque entero (`/red`, `/red background` (**sin confirmar** la sintaxis exacta del fondo), o `Cmd/Ctrl + /` + nombre del color). `Cmd/Ctrl + Shift + H` reaplica el último color. Selector de colores compacto desde 11/2024 (terceros).
- **Links**: `Cmd/Ctrl + K`, o pegar una URL con texto seleccionado.
- **Fuente / tamaño**: no hay tamaños de letra por texto; solo fuente de página (Default, Serif, Mono) y "texto chico" (ver 5.1).
- **Sin alineación de texto**.
- **Corrector ortográfico**: en web depende del navegador; el desktop tiene corrector propio activado por defecto.

### 4.2 Comentarios y discusiones

Fuente: https://www.notion.com/help/comments-mentions-and-reminders

- **Comentario de página**: "Add comment" arriba de la página. Desde 11/2026 cada comentario de página de nivel superior arranca su propia discusión (antes se agrupaban). Desde 08/2025 se puede elegir si los comentarios de página van antes o después del contenido (terceros).
- Las respuestas forman un hilo de un solo nivel.
- **Comentario inline**: seleccionar texto → Comment; ⋮⋮ → Comment; ícono 💬 al pasar sobre el bloque; `Cmd/Ctrl + Shift + M`. No se puede comentar varios bloques a la vez, pero sí una selección de texto que cruce bloques.
- Visualización inline: `•••` → Customize page → Inline comments: Default (al costado del texto) o Minimal (solo ícono).
- **Resolver / reabrir**: ✔️ por hilo; un comentario de página queda resuelto cuando se resuelve su último hilo abierto. Reabrir desde el panel 💬 filtrando por Resolved, o desde el Inbox.
- Editar o borrar desde `•••` del comentario.
- **Panel de comentarios** (💬 arriba): punto rojo si hay sin leer; filtro por persona y estado; clic lleva a donde se hizo; no se reordena mientras está abierto.
- **Panel de discusiones**: todas las discusiones en orden cronológico; leer, responder, resolver.
- Silenciar respuestas por hilo (03/2026, terceros); se reactivan si te mencionan.
- **Reacciones**: sobre texto seleccionado (🙂) y sobre comentarios.
- Comentarios en bases: por página, por fila (⋮⋮/`•••`/clic derecho) y por propiedad (💬 al pasar sobre la propiedad).
- Agentes: mencionar un Custom Agent en una discusión inicia una conversación; publica su progreso en el hilo.

### 4.3 Sugerencias de edición (suggested edits)

Fuente: https://www.notion.com/help/suggested-edits

- Requiere acceso "Can comment" o superior y que la página no esté bloqueada.
- Activar: `•••` → Suggest edits. Arriba aparece "Suggesting".
- Escribir propone agregar; borrar propone quitar. Las sugerencias aparecen al costado; se pueden comentar.
- **Solo en**: texto, to-do, títulos, viñetas y numeradas. **No en**: bases inline, propiedades, páginas abiertas en peek.
- Salir: X junto a "Suggesting" o `•••` → Stop.
- Responder: ✔️ acepta, ❌ rechaza, reaccionar o responder. El dueño recibe notificación en el Inbox.
- "Aceptar todas": **sin confirmar** (no figura en la ayuda).
- Para impedir sugerencias: bloquear la página.
- Desde 08/2026 los agentes también proponen ediciones como sugerencias aceptables una por una; desde 11/2025 se puede impedir que Notion AI edite directo (solo sugiere) (terceros).

### 4.4 Menciones y recordatorios

Fuentes: https://www.notion.com/help/comments-mentions-and-reminders · https://www.notion.com/help/reminders

- Las menciones llegan al Inbox (badge rojo); no se pueden filtrar las menciones ni las respuestas. Si tenés Notion abierto solo ves el badge; si está cerrado, llega mail. No llegan notificaciones de menciones en una página que ya tenés abierta.
- Mencionar a alguien en una propiedad Persona también notifica.
- **Recordatorio**: `@remind tomorrow`, `@remind Wednesday at 1pm`. Crea un tag azul; clic abre un calendario para cambiar fecha/hora, anticipación del aviso, formato de fecha y zona horaria. Se pone rojo cuando llega el día o está vencido.
- Recordar a otro: en la misma línea `@Persona @remind next Monday 9am` (solo en páginas, no en bases).
- En bases: desde la propiedad Fecha (fecha, hora, aviso anticipado).
- Notificación: desktop push a la hora; móvil push dentro de los 5 minutos; si Notion no está abierto, push móvil + mail. Aparecen en el filtro Updates del Inbox.
- **No hay recordatorios recurrentes**.

---

## 5. Opciones de la página

### 5.1 Apariencia (`•••` → Appearance & layout)

Fuente: https://www.notion.com/help/customize-and-style-your-content

- **Fuente**: Default, Serif, Mono; aplica a todo el texto de la página.
- **Small text**: achica el texto de la página.
- **Full width**: achica márgenes. No se puede hacer default para todas las páginas.
- Small text y full width solo en desktop y web.
- **Table of contents** flotante: on/off.
- **Page discussions**: on/off.
- High Contrast Mode (07/2026, por dispositivo, desktop y web) (terceros).

### 5.2 Icono y portada

- **Icono**: "Add icon" al pasar sobre la parte superior. Pestañas Emoji, Icon, Upload (archivo o URL, ideal 280×280 px). 🔀 elige un emoji al azar. Al subir, opción "Add to workspace Emoji library". Remove para quitarlo. Desde 10/2025 se elige el color del icono; desde 07/2025 se puede pegar una imagen del portapapeles; desde 12/2026 el selector agrupa por secciones con recientes primero (terceros).
- **Emoji custom**: `/emoji` → `+` → subir, nombrar, Save. Sirven como icono, reacción o texto inline; no se ven en widgets móviles.
- **Portada (cover)**: "Add cover" / "Change cover". Galería de Notion, Upload, Link o Unsplash. Ancho recomendado ≥ 1.500 px; se adapta al ancho de ventana. Reposicionar: **sin confirmar** en la ayuda actual. Desde 02/2026 portadas generadas con IA; desde 04/2026 nuevas galerías y botón de descarga (terceros).

### 5.3 Propiedades, backlinks, verificación

Fuente: https://www.notion.com/help/create-links-and-backlinks

- **Propiedades**: son de las páginas de bases de datos (se muestran debajo del título; las páginas de base pueden usar layouts personalizados). Que una página común pueda tener propiedades: **sin confirmar** (no surge de la ayuda revisada).
- **Backlinks**: se crean automáticamente al mencionar una página con `@`. Se ven debajo del título (o debajo de las propiedades en páginas de base) y al pasar el mouse. Solo ves backlinks de páginas a las que tenés acceso; los de tus páginas privadas no los ven otros; se rotulan "Private". Las opciones de visualización (expandido / popover / off) **sin confirmar** en la ayuda actual.
- Verificación de páginas (03/2025, terceros): cualquier página puede marcarse como verificada.
- Contador de visitas clickeable con quién vio y editó (08/2025, terceros).

### 5.4 Página de inicio

Fuente: https://www.notion.com/help/notion-new-tab-extension · https://www.guideflow.com/tutorial/how-to-set-home-as-open-on-start-in-notion (terceros)

- Settings → Preferences → "Open on start": Home, Last visited page (default), Top page in sidebar, Notion AI.
- Desde Home: menú arriba a la derecha → Change default start page.
- Extensión de Chrome "New Tab" que abre lo mismo en cada pestaña nueva (11/2025).

### 5.5 Otras opciones de página relevantes

- **Present (beta)** (02/2026, terceros): convierte la página en presentación.
- **Copy page contents** (02/2026, terceros): copia la página como Markdown.
- Ícono "Copy link" en la barra superior (04/2026, terceros). `Cmd/Ctrl + L` copia la URL.
- Hover en las migas de pan muestra páginas hermanas (04/2026, terceros).
- Colaboración en tiempo real: avatares junto a los bloques que otros editan; varios pueden editar el mismo bloque y se muestra el último cambio; clic en un avatar te lleva a donde está esa persona; sin límite de personas simultáneas. Fuente: https://www.notion.com/help/collaborate-within-a-workspace

---

## 6. Historial, deshacer, papelera, bloqueo

### 6.1 Historial de versiones

Fuentes: https://www.notion.com/help/duplicate-delete-and-restore-content · https://www.notion.com/releases (Notion 3.8)

- `•••` → Version history. Requiere al menos "Can edit".
- Se guarda una versión cada 10 minutos de edición activa, más una a los 2 minutos de la última edición.
- **Retención**: Free 7 días; Plus 30 días; Business 90 días; Enterprise ilimitado con historial completo de quién cambió qué.
- Resalta ediciones de texto, bloques agregados/borrados y algunos cambios no textuales y de tablas/bases (no todo). Comparación detallada no disponible en móvil.
- Restaurar: copiar bloques sueltos de una versión vieja y pegarlos, o Restore de la versión entera. Una restauración se puede revertir restaurando una versión más nueva.
- Se puede nombrar y marcar una versión y compartir su URL.
- Bases: restaurar devuelve páginas y propiedades pero no el texto dentro de cada página (hay que restaurarlas una por una); las vistas pueden cambiar; los permisos de columna se mantienen como están hoy.
- Notion 3.8 (13/10/2026): historial renovado con ediciones resaltadas, seguimiento detallado de cambios de bases y atribución (incluye agentes, clientes MCP y automatizaciones en "Last edited by").

### 6.2 Deshacer

- `Cmd/Ctrl + Z`: **sin confirmar** en la ayuda oficial (no aparece en la lista de atajos). Caso borde documentado: Deshacer no recupera las copias de un bloque sincronizado con más de 10 copias cuando se borra el original o se hace Unsync all.

### 6.3 Papelera y borrado

Fuente: https://www.notion.com/help/duplicate-delete-and-restore-content

- Borrar bloque: ⋮⋮ → Delete, `•••` (imágenes, embeds, sub-páginas, bookmarks), clic derecho, o tecla Delete con selección.
- Páginas a la papelera: `•••`/clic derecho en sidebar → Move to Trash, `•••` de la página, ⋮⋮ en sub-páginas, arrastrar a Trash, o seleccionar el bloque de página y Delete.
- **Ciclo**: En papelera (restaurable, 30 días por defecto) → Borrada (otros 30 días) → Borrada permanentemente (irrecuperable, ni por owners). Enterprise puede configurar los plazos.
- Buscar en papelera por texto, "Last edited by", ubicación original o teamspace. Las páginas en papelera no se pueden editar.
- No hay "vaciar papelera" masivo.
- Soporte puede restaurar snapshots de los últimos 30 días de la base de datos ante borrados permanentes accidentales.
- **Archivar** (beta, Business y Enterprise según la ayuda; los terceros dicen "todos los planes", contradicción): oculta de búsqueda, banner "Archived", los links siguen andando, archiva sub-páginas.

### 6.4 Bloquear página (lock page)

Fuente: https://www.notion.com/help/collaborate-within-a-workspace

- `•••` → Lock page: la página queda de solo lectura para todos, incluido quien la bloqueó. Aparece "Locked" junto al nombre en la miga de pan.
- No es un cambio de permisos: cualquiera con Full access o Can edit puede quitarlo.
- Clic en "Locked": **Unlock for me** (solo para vos; aparece "Re-lock") o **Unlock for everyone** (hay que volver a bloquear a mano). Desde 04/2025 el desbloqueo temporal se re-bloquea al terminar la sesión (terceros).
- Lock database (bases de página completa): bloquea vistas y propiedades, pero los datos se siguen editando.
- Una página bloqueada no admite sugerencias de edición.

---

## 7. Pegado inteligente, importación y arrastre de archivos

Fuentes: https://www.notion.com/help/embed-and-connect-other-apps · https://www.notion.com/help/import-data-into-notion · https://www.notion.com/help/images-files-and-media · terceros citados

- **Pegar URL**: menú con Paste as mention / Paste as bookmark / Create embed / Paste as preview / URL. Pegar una URL con texto seleccionado lo convierte en link. Se reconocen automáticamente URLs embebibles. Pegar URL de iframe (`<iframe…`) no; tiene que empezar con https.
- **Pegar imágenes** del portapapeles: soportado.
- **Pegar Markdown**: se convierte a bloques (títulos, listas, negrita, itálica, links, código, tablas) (fuente de terceros; la ayuda oficial no lo describe). Si el portapapeles trae HTML, puede ganar el HTML; pegar como texto plano (`Cmd/Ctrl + Shift + V`) fuerza el parseo de Markdown (terceros, **sin confirmar** oficialmente).
- **Pegar desde Google Docs/Word/web**: se conserva el formato básico vía HTML del portapapeles (terceros, **sin confirmar** oficialmente).
- **Arrastrar archivos** desde el escritorio a la página: Notion los sube y guarda; imágenes y videos se vuelven sus bloques; también a celdas, tarjetas, galerías y propiedades Files & media.
- Abrir `.md` desde el administrador de archivos con "Open in" Notion (07/2026, terceros).
- **Importación** (Settings → Import o `/import`): .txt, .md, .docx, CSV, HTML, PDF, ZIP; apps: Evernote, Trello, Quip, Dropbox Paper, Hackpad, Google Docs, WorkFlowy, Confluence, Asana, Monday.com, Granola.
  - Google Docs: un doc = una página, de a uno; no traen sugerencias, comentarios, colores, divisores, encabezados/pies; checklists → viñetas.
  - Word: texto, títulos, listas, imágenes y tablas; no comentarios, control de cambios ni layouts avanzados.
  - PDF: tablas → tablas simples; títulos, citas y código pueden perder formato.
  - Límites: Word/HTML/Markdown/Google Docs/CSV 5 MB (Free) / 50 MB (pago); PDF 5 MB / 20 MB; ZIP hasta 5 GB (más de 10.000 archivos suele fallar); HTML y Markdown ~120 importaciones cada 12 horas. Lo importado cuenta para el almacenamiento.

---

## 8. Reglas de negocio y límites del área

| Tema                 | Regla                                                                                                                                                                                                                                                                                                                                                  | Fuente                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Bloques en plan Free | Límite de bloques en workspaces Free (también unipersonales). Al llegar: no se pueden agregar bloques; se puede ver, editar, mover, exportar y borrar. Borrar bloques o vaciar la papelera **no** libera cupo (cuenta lo creado desde el alta). 3 días de gracia. Lo creado por API/MCP cuenta. Teamspaces no cuentan. Uso en Settings → Upgrade plan. | https://www.notion.com/help/understanding-block-usage            |
| Número del límite    | 5.000 bloques para workspaces unipersonales creados después del 23/11/2026 (terceros; la ayuda no da el número). Enforced en la REST API desde 09/2026 (terceros).                                                                                                                                                                                     | https://matthiasfrank.de/en/notion-updates/                      |
| Archivo por subida   | Free 5 MB; pagos hasta 5 GB                                                                                                                                                                                                                                                                                                                            | https://www.notion.com/help/images-files-and-media               |
| Almacenamiento       | Free 512 MB por workspace                                                                                                                                                                                                                                                                                                                              | idem                                                             |
| Historial            | Free 7 d / Plus 30 d / Business 90 d / Enterprise ilimitado                                                                                                                                                                                                                                                                                            | https://www.notion.com/help/duplicate-delete-and-restore-content |
| Papelera             | 30 + 30 días                                                                                                                                                                                                                                                                                                                                           | idem                                                             |
| Botones              | Gmail y webhook solo pagos; Slack desde Plus; notificaciones hasta 20 personas                                                                                                                                                                                                                                                                         | https://www.notion.com/help/buttons                              |
| Sincronizados        | >10 copias: borrar original o Unsync all elimina copias sin deshacer                                                                                                                                                                                                                                                                                   | https://www.notion.com/help/synced-blocks                        |
| Custom blocks        | Business/Enterprise                                                                                                                                                                                                                                                                                                                                    | https://www.notion.com/help/custom-blocks                        |
| Editores simultáneos | Sin límite                                                                                                                                                                                                                                                                                                                                             | https://www.notion.com/help/collaborate-within-a-workspace       |

---

## 9. Limitaciones conocidas del editor (documentadas)

- No hay alineación de texto.
- No hay tamaños de letra por texto; solo fuente de página y texto chico.
- Títulos solo hasta H4.
- Toggles sin estado por defecto.
- No hay recordatorios recurrentes.
- No se puede pegar en varias celdas de tabla simple a la vez.
- Selección parcial de texto entre bloques no funciona en Firefox.
- Sin `/` ni asas en móvil; columnas se apilan en móvil.
- Full width / small text no se pueden fijar como default global.
- Sugerencias de edición limitadas a 5 tipos de bloque.
- KaTeX sin `align`.

---

## Fuentes

Oficiales (Notion)

- https://www.notion.com/help/what-is-a-block
- https://www.notion.com/help/writing-and-editing-basics
- https://www.notion.com/help/keyboard-shortcuts
- https://www.notion.com/help/columns-headings-and-dividers
- https://www.notion.com/help/code-blocks
- https://www.notion.com/help/math-equations
- https://www.notion.com/help/synced-blocks
- https://www.notion.com/help/buttons
- https://www.notion.com/help/images-files-and-media
- https://www.notion.com/help/embed-and-connect-other-apps
- https://www.notion.com/help/create-links-and-backlinks
- https://www.notion.com/help/comments-mentions-and-reminders
- https://www.notion.com/help/suggested-edits
- https://www.notion.com/help/reminders
- https://www.notion.com/help/duplicate-delete-and-restore-content
- https://www.notion.com/help/customize-and-style-your-content
- https://www.notion.com/help/collaborate-within-a-workspace
- https://www.notion.com/help/understanding-block-usage
- https://www.notion.com/help/import-data-into-notion
- https://www.notion.com/help/custom-blocks
- https://www.notion.com/help/notion-new-tab-extension
- https://www.notion.com/help/guides/types-of-content-blocks
- https://www.notion.com/help/guides/simple-tables-vs-databases
- https://www.notion.com/releases
- https://developers.notion.com/reference/block
- https://twitter.com/NotionHQ/status/1415011093810876418

Terceros (usados donde la ayuda oficial no alcanza)

- https://matthiasfrank.de/en/notion-updates/ (changelog no oficial detallado)
- https://alternativeto.net/news/2026/3/notion-3-4-adds-dashboard-sidebar-revamp-tabs-block-page-archiving-and-presentation-mode
- https://www.notion4teachers.com/blog/how-to-use-tabs-in-notion
- https://matthiasfrank.de/en/notion-html-blocks/
- https://nos-workspace.com/learn/embed-html-in-notion
- https://mindfulsetups.com/notion/guides/html-block-vs-embed
- https://www.koru.do/en/blog/mermaid-diagrams-in-notes-apps
- https://matthiasfrank.de/en/notion-colors/
- https://uno.notion.vip/enhanced-block-formatting-and-a-bolstered-mobile-experience-in-notion-2-11/
- https://bulkmd.app/blog/importing-markdown-into-notion
- https://notionthings.com/2023/03/21/create-automated-workflows-with-enhanced-notion-buttons/
- https://www.guideflow.com/tutorial/how-to-set-home-as-open-on-start-in-notion
