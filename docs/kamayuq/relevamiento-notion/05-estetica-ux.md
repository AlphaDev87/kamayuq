# Notion: estética, diseño visual y patrones de interfaz (UX/UI)

Relevamiento hecho el 17/12/2026. Todo lo marcado **[medido]** sale de abrir páginas públicas de Notion con Playwright (Chromium headless, viewport 1440×900, sin iniciar sesión) y leer los estilos computados y las variables CSS. Las páginas que se usaron fueron:

- **P1:** página de demostración pública con casi todos los bloques de texto y colores (`notion.so/Demo-of-notion-x-…`, que hoy **redirige a `app.notion.com/p/…`**).
- **P2:** "Color Reference" de Thomas Frank (`thomasfrank.notion.site`).
- **P3:** plantilla oficial "Bug Tracker" de Notion (`notion.notion.site`), con un tablero, un formulario y un gráfico.

Lo demás sale del centro de ayuda, de las notas de versión o de fuentes de terceros, y cada dato lleva su fuente entre corchetes (la lista completa está al final). Lo que no se pudo medir ni confirmar dice **(sin confirmar)**.

Límite: sin sesión iniciada no se ve la app de edición completa (barra lateral del espacio de trabajo, menú `/`, asa ⋮⋮, página vacía nueva). Esas partes se describen con documentación y quedan señaladas.

> Nota técnica: Cloudflare limita los pedidos a `*.notion.site` ("Just a moment…" después de 1 o 2 cargas seguidas). `app.notion.com` no limitó.

---

## 1. Tipografía

### 1.1 Fuentes

| Uso                                       | Familia / stack                                                                                                                                                                                                                                                                                   | Fuente                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Interfaz y contenido (opción **Default**) | `ui-sans-serif, -apple-system, "system-ui", "Segoe UI Variable Display", "Segoe UI", Helvetica, "Apple Color Emoji", "Noto Sans Arabic", "Noto Sans Hebrew", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol"`. Es la fuente del sistema: San Francisco en macOS/iOS y Segoe UI en Windows. | [medido P1, P2]                                                   |
| Opción de página **Serif**                | Familia **Lyon-Text** (400, 400 itálica, 600, 600 itálica), servida como woff desde `/_assets/lyon-text-*.woff`. Stack: `Lyon-Text, Georgia, ui-serif, serif`.                                                                                                                                    | @font-face [medido P1]; stack [export HTML de Notion, userstyles] |
| Opción de página **Mono**                 | Familia **iawriter-mono** (iA Writer Mono: 400, itálica, 600, 600 itálica), desde `/_assets/iawriter-mono-*.woff`. Stack: `iawriter-mono, Nitti, Menlo, Courier, monospace`.                                                                                                                      | @font-face [medido P1]; stack [export HTML]                       |
| Código en línea y bloques de código       | `SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace` (regla `.xmzfycu`). En el HTML exportado: `"SFMono-Regular", Menlo, Consolas, "PT Mono", "Liberation Mono", Courier, monospace`.                                                                                                  | [medido P1], [export HTML]                                        |
| Otras cargadas por la app                 | `inter` (400/500/600/700), `Noto Serif SC/TC`, `Noto Sans Arabic/Hebrew`, `permanent-marker`, `Mcp-Caveat` (manuscrita, 700) y KaTeX para ecuaciones. Todas registradas pero **sin cargar** en la página leída, así que se usan solo en contextos puntuales (sin confirmar cuáles).               | [medido P2, `document.fonts`]                                     |
| Sitio de marketing notion.com (no la app) | NotionInter y Lyon Text, según un análisis de terceros.                                                                                                                                                                                                                                           | [administrakt0r/design-systems] (sin confirmar)                   |

- Las tres opciones de fuente están en el menú `•••` de la página (sección _Appearance & layout_): **Default**, **Serif** y **Mono**. Junto a ellas están los interruptores **Small text** y **Full width**. Full width solo existe en escritorio y web. [help: customize-and-style-your-content]
- Small text achica el texto de la página. El tamaño exacto (14px es lo que se suele citar) queda **(sin confirmar)**: no hubo una página pública con esa opción para medirla.

### 1.2 Tamaños, pesos e interlineado [medido P1/P2, escritorio 1440px, fuente Default]

| Elemento                                                | Tamaño                                                                              | Peso | Interlineado   | Padding vertical del bloque                        | Color (claro)                                         |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---- | -------------- | -------------------------------------------------- | ----------------------------------------------------- |
| Título de página                                        | **40px**                                                                            | 700  | 48px (1.2)     | —                                                  | `#2c2c2b`                                             |
| H1 (`#`)                                                | **(sin confirmar)**: no había H1 en las páginas medidas. Se suele citar 30px / 600. |      |                |                                                    |                                                       |
| H2 (`##`)                                               | **24px**                                                                            | 600  | 31.2px (1.3)   | 2px arriba y abajo                                 | `#2c2c2b`                                             |
| H3 (`###`)                                              | **20px**                                                                            | 600  | 26px (1.3)     | 2px                                                | `#2c2c2b`                                             |
| H4 (nuevo en Notion 3.4, marzo de 2026)                 | entre H3 y el cuerpo [release 2026-03-26]; valor exacto (sin confirmar)             |      |                |                                                    |                                                       |
| Cuerpo (bloque de texto)                                | **16px**                                                                            | 400  | **24px (1.5)** | 2px (el contenedor del bloque mide 28px por línea) | `#2c2c2b`                                             |
| Lista, toggle, cita                                     | 16px                                                                                | 400  | 24px           | 2px                                                |                                                       |
| Texto secundario ("View details", autor de una mención) | 14px aprox. (sin confirmar)                                                         |      |                |                                                    | `#7d7a75` (`--c-texSec`)                              |
| Pestañas de vista de base de datos                      | **14px**                                                                            | 500  | — (alto 32px)  |                                                    | activa `#2c2c2b`, inactiva `#7d7a75` [medido P3]      |
| Placeholder del título vacío                            | —                                                                                   | —    | —              | —                                                  | `#37352f26` (`--cl-pagTitPlaTexCol`, 15% de opacidad) |

- **Móvil** (viewport de iPhone 13, 390px) [medido P1]: título **28px** / 700 / 33.6px; H2 **20px** / 600 / 26px; H3 18.72px / 600; cuerpo 16px con interlineado **22px**.
- Los encabezados no llevan `letter-spacing` (`normal`).
- Los enlaces se ven como texto del mismo color con subrayado fino: `text-decoration-thickness: 0.05em`, color de subrayado `#37352f40` (`--cl-linDecCol`), `text-underline-offset: 10%` y peso 500 en menciones de página. [medido P2]

### 1.3 Columna de lectura y márgenes [medido: reglas CSS `.layout` en P1]

La página es una grilla CSS de tres columnas: `[margen] [contenido] [margen]`.

| Modo (`.layout…`)                                     | Ancho de contenido                                  | Margen lateral                                                       |
| ----------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------- |
| Normal (`.layout`)                                    | `minmax(auto, 720px)` → **720px** medidos           | `minmax(96px, 1fr)` (en 1440px el contenido queda centrado en x=360) |
| **Full width** (`.layout-wide`)                       | `1fr` (ocupa todo)                                  | **96px** fijos                                                       |
| Full width con panel derecho abierto (comentarios/IA) | `1fr`                                               | izquierdo 96px, derecho **468px**                                    |
| Side peek (`.layout-side-peek`)                       | `1fr`                                               | 76px                                                                 |
| Center peek (`.layout-center-peek`)                   | `1fr`                                               | 126px, con `transition: grid-template-columns 0.2s ease-in-out`      |
| Teléfono (`.layout-phone`)                            | `1fr`                                               | **18px**                                                             |
| Tablet                                                | `1fr` con margen 96px; desde 900px: contenido 708px |                                                                      |
| Home rediseñado (escritorio)                          | `minmax(auto, 756px)`                               | `minmax(20px, 1fr)`                                                  |
| Home / Meet                                           | `minmax(auto, 900px)`                               | `minmax(56px, 1fr)`                                                  |
| Formulario                                            | `minmax(auto, 600px)`                               | `minmax(40px, 1fr)`                                                  |
| Chat de IA a pantalla completa                        | `minmax(auto, 710px)`                               | `minmax(40px, 1fr)`                                                  |
| Vista previa de plantilla                             | `minmax(auto, 900px)`                               | `minmax(20px, 1fr)`                                                  |
| Marketplace                                           | `minmax(auto, 1248px)`                              | 96px (64px con ≤1123px)                                              |

- Los bloques de texto quedan dentro de los 720px con unos 6px de padding horizontal propio (texto en x=366 cuando el contenedor arranca en x=360). [medido P1]
- `.layout-editor { padding-top: 5px }` y el divisor de secciones es `1px solid rgba(55,53,47,0.09)`. [medido P1]

---

## 2. Color

### 2.1 Sistema de tokens (cómo está armado hoy)

El CSS actual de Notion define unas **780 variables** con nombres abreviados [medido P1/P2]:

- **Paleta cruda** `--c-pal<Color><escala>`: `palGra`, `palBro`, `palOra`, `palYel`, `palGre`, `palBlu`, `palPur`, `palPin`, `palRed`, `palUiBlu` y `palTraGra` (gris transparente), con escalas de 30 a 900. Por ejemplo, `--c-palUiBlu600: #2383e2` es el azul de interfaz.
- **Semánticos** `--c-<rol><Nivel>`: `tex` (texto), `ico` (icono), `bac` (fondo), `bor` (borde), con niveles `Pri/Sec/Ter/Dis/Acc/Inv/Ele/Int` y sufijo `Tra` cuando el color es transparente.
- **Por color** `--c-<col><Rol><Nivel>`, por ejemplo `--c-bluTexSec` o `--ca-bluBacSecTra`, para los 10 colores más **teal** (`tea`), que aparece en los tokens pero no en el selector de colores del usuario (sin confirmar si se puede elegir).
- Prefijos: `--c-` es igual en los dos temas; `--cl-` y `--cd-` son específicos de claro u oscuro; `--ca-` son valores con alfa.
- El tema se aplica con las clases `.notion-light-theme` y `.notion-dark-theme` en `.notion-app-inner`. Sin sesión, la página pública sigue `prefers-color-scheme`. [medido]

### 2.2 Superficies y grises de interfaz [medido P1, tema claro y oscuro reales]

| Token                           | Uso                                        | Claro                                      | Oscuro                                     |
| ------------------------------- | ------------------------------------------ | ------------------------------------------ | ------------------------------------------ |
| `--c-bacPri`                    | fondo de página                            | `#ffffff`                                  | `#191919`                                  |
| `--c-bacSec`                    | fondo secundario (barra lateral, paneles)  | `#f9f8f7`                                  | `#202020`                                  |
| `--c-bacTer`                    | fondo terciario                            | `#f0efed`                                  | `#383836`                                  |
| `--c-bacEle`                    | superficie elevada                         | `#ffffff`                                  | `#202020`                                  |
| `--c-popBac`                    | menús y popovers                           | `#ffffff`                                  | `#252525`                                  |
| `--ca-popOveBac`                | velo detrás de los modales                 | `#0f0f0f99`                                | `#0f0f0f99`                                |
| `--ca-popWaxPapBac`             | "papel manteca" translúcido                | `#ffffffe6`                                | `#202020e6`                                |
| `--c-bacInt` / `--ca-bacIntTra` | fondo interactivo (hover/press de botones) | `#f4f3f3` / `#211b170d`                    | `#262626` / `#ffffff0e`                    |
| `--cl-hovDisBac`                | hover                                      | `#37352f08`                                | `#202020`                                  |
| `--ca-sidIteSelBac`             | ítem seleccionado de la barra lateral      | `#00000008`                                | `#ffffff0e`                                |
| `--c-sidSecCol`                 | títulos de sección de la barra lateral     | `#91918e`                                  | `#9b9b9b`                                  |
| `--ca-tabRowHovBac`             | hover de fila de tabla                     | `#37352f06`                                | `#ffffff0e`                                |
| `--cd-tabHeaRowColBac`          | fondo de encabezado de tabla               | `#f7f6f3`                                  | `#ffffff08`                                |
| `--c-codStiBloBac`              | fondo de bloque de código                  | `#f7f6f3`                                  | `#272727`                                  |
| `--c-calIteBac`                 | evento de calendario                       | `#ffffff`                                  | `#2f2f2f`                                  |
| `--cd-boaIteDefBac`             | tarjeta de tablero                         | `#ffffff`                                  | `#ffffff0e`                                |
| `--c-timBac`                    | fondo de línea de tiempo                   | `#fdfdfd`                                  | `#191919`                                  |
| `--c-topFav`                    | estrella de favorito                       | `#f6c050`                                  | `#ca984d`                                  |
| `--c-topAndSha`                 | sombra de menús flotantes                  | `#0f0f0f1a 0 2px 4px, #0f0f0f26 0 2px 8px` | `#0f0f0f33 0 2px 4px, #0f0f0f4d 0 2px 8px` |

| Texto / borde / icono                                                          | Claro                             | Oscuro                                               |
| ------------------------------------------------------------------------------ | --------------------------------- | ---------------------------------------------------- |
| `--c-texPri` (texto principal)                                                 | `#2c2c2b`                         | `#f0efed`                                            |
| `--c-texSec` (secundario)                                                      | `#7d7a75`                         | `#ada9a3`                                            |
| `--c-texTer` (terciario)                                                       | `#a19e99`                         | `#7d7a75`                                            |
| `--c-texDis` (deshabilitado)                                                   | `#bcbab6`                         | `#5f5e59`                                            |
| `--c-icoPri` / `--c-icoSec`                                                    | `#383836` / `#8e8b86`             | `#e6e5e3` / `#ada9a3`                                |
| `--c-borPri` / `--c-borSec` / `--c-borStr`                                     | `#e6e5e3` / `#f0efed` / `#d4d3cf` | `#383836` / `#2c2c2b` / `#5f5e59`                    |
| `--ca-borPriTra` (borde translúcido de callouts)                               | `#1c13011c`                       | `#ffffeb1a`                                          |
| Azul de acento (`--c-palUiBlu600`, botones primarios, foco, guías de arrastre) | `#2383e2`                         | `#2383e2` (hover `#105fad` claro / `#4fa7ff` oscuro) |
| Selección de texto (`::selection`)                                             | `rgba(35,131,226,0.28)`           | (sin confirmar)                                      |

Observaciones:

- El texto principal **ya no es el clásico `#37352f`**: hoy es `#2c2c2b`. Algunos tokens heredados todavía usan `#37352f` con alfa (hover, subrayado, placeholder). El texto oscuro tampoco es blanco puro: `#f0efed`. [medido]
- Los grises son **cálidos**: tienen un leve tinte marrón o amarillo (`#f9f8f7`, `#7d7a75`, alfas sobre `#2a1c00`).
- Un análisis de terceros de 2026 da para oscuro: página `#191919`, barra lateral `#202020`, menús `#252525` y hover de ítem de menú `#2f2f2f`, lo que coincide con lo medido. [themeandcolor.com]

### 2.3 Los 10 colores de contenido (texto, resaltado y fondo de bloque)

Los colores que puede elegir el usuario son **Default, Gray, Brown, Orange, Yellow, Green, Blue, Purple, Pink y Red**. Se aplican desde el menú "A" de la barra de formato, con `/rojo` (`/red`), con `cmd/ctrl+/`, o con `cmd/ctrl+shift+H` para repetir el último. [help: customize-and-style-your-content; matthiasfrank.de]

Valores **[medidos en P1]**, con los tokens que usa el HTML real (`style="color:var(--c-bluTexSec)"` y `style="background:var(--ca-bluBacSecTra)"`):

| Color                  | Texto (`--c-xxxTexSec`), claro = oscuro | Resaltado de texto (`--ca-xxxBacSecTra`) claro | Resaltado oscuro | Fondo suave (`--c-xxxBacPri`) claro / oscuro | Fondo medio (`--c-xxxBacSec`) claro / oscuro | Icono (`--c-xxxIcoSec`) claro / oscuro |
| ---------------------- | --------------------------------------- | ---------------------------------------------- | ---------------- | -------------------------------------------- | -------------------------------------------- | -------------------------------------- |
| Default                | `#2c2c2b` (oscuro `#f0efed`)            | —                                              | —                | `#ffffff` / `#191919`                        | —                                            | —                                      |
| Gray                   | `#7d7a75`                               | `#2a1c0012`                                    | `#ffffeb1a`      | `#f9f8f7` / `#202020`                        | `#f0efed` / `#383836`                        | `#7d7a75` / `#7d7a75`                  |
| Brown                  | `#9f765a`                               | `#8b2e0016`                                    | `#ffb18131`      | `#faf8f6` / `#25201d`                        | `#f5ede9` / `#45362d`                        | `#9f765a` / `#bca290`                  |
| Orange                 | `#d27b2d`                               | `#e0650121`                                    | `#ff934b47`      | `#fcf7f4` / `#231e1b`                        | `#fbebde` / `#53361f`                        | `#d27b2d` / `#cba27d`                  |
| Yellow                 | `#cb9434`                               | `#d3a80023`                                    | `#ffcd4b3d`      | `#fcfaef` / `#23221a`                        | `#f9f3dc` / `#504425`                        | `#cb9434` / `#d8c283`                  |
| Green                  | `#50946e`                               | `#00642d17`                                    | `#6cffac28`      | `#f6f9f7` / `#1b211d`                        | `#e8f1ec` / `#263d30`                        | `#50946e` / `#8bb79d`                  |
| Blue                   | `#387dc9`                               | `#007cd718`                                    | `#439bff3d`      | `#f3f9fd` / `#1a2027`                        | `#e5f2fc` / `#233850`                        | `#387dc9` / `#83abe1`                  |
| Purple                 | `#9a6bb4`                               | `#6600b214`                                    | `#c87dff33`      | `#faf7fc` / `#221d25`                        | `#f3ebf9` / `#3c2d47`                        | `#9a6bb4` / `#9a6bb4`                  |
| Pink                   | `#c14c8a`                               | `#c5005d16`                                    | `#ff67b13b`      | `#fcf7f9` / `#261c20`                        | `#fae9f1` / `#4e2b3c`                        | `#c14c8a` / `#c897ad`                  |
| Red                    | `#cf5148`                               | `#df160018`                                    | `#ff685c3d`      | `#fdf6f6` / `#241d1d`                        | `#fce9e7` / `#502c29`                        | `#cf5148` / `#d0988d`                  |
| (Teal, solo en tokens) | `#2c8b9e`                               | `#019dbd1f`                                    | `#00cdf533`      | `#f3fafb` / `#172124`                        | `#e0f3f7` / `#143d45`                        |                                        |

Cómo leer la tabla:

- **El texto de color resolvió al mismo hex en claro y en oscuro** (tonos medios que funcionan sobre los dos fondos). Lo que cambia entre temas son los fondos y los resaltados, que **son translúcidos (rgba)** y se mezclan con el fondo de abajo. [medido: carga real con `prefers-color-scheme: dark`]
- El **callout** por defecto usa `--c-graBacPri` (`#f9f8f7` / `#202020`), radio 10px y borde `1px solid --ca-borPriTra`. Cuando el callout tiene un color de texto, queda blanco con borde gris claro. [medido P1/P2; help]
- **Hay valores publicados que no coinciden**:
  - matthiasfrank.de (actualizado el 13/12/2026) da para claro texto/fondo, por ejemplo Blue `#487CA5`/`#E9F3F7`, Red `#C4554D`/`#FAECEC` y Default `#373530`, y para oscuro Blue `#447ACB`/`#1F282D`, con texto y fondo distintos en cada tema. También lista colores de icono (Blue `#337EA9`, Red `#D44C47`…), que coinciden con la paleta cruda `palXxx500` medida (`--cd-palBlu500 #337ea9`, `--cd-palRed500 #cd3c3a`…). Probablemente esos valores salen de otra superficie (la app con sesión o la escala `pal`). En una página pública, lo que se pinta es lo de la tabla de arriba.
  - La referencia de Thomas Frank (2024) usa la escala anterior: texto azul `rgb(51,126,169)`, fondo azul `rgb(211,229,239)`, oscuro `rgb(40,69,108)`.
  - La paleta "clásica" que circula (embednotion, de unos 3 años) es más vieja todavía: texto `#37352F`, rojo `#E03E3E`, fondo oscuro `#2F3437`. Ya no se usa.

### 2.4 Etiquetas (Select / Multi-select / Status)

- Los colores de opción son los mismos 10 y "se asignan al azar" al crear la opción. Status agrupa en **To-do / In progress / Complete**. [help: database-properties]
- Medidas tomadas en el tablero de P3 (columnas y tarjetas en la sección 7) [captura `capturas/bugtracker-tablero-light.png`]:

| Elemento                                        | Forma                                                                                             | Tipografía                       | Colores (tokens)                                                                 | Ejemplo claro                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Etiqueta Select / Multi-select** (en tarjeta) | rectángulo: alto **18px**, radio **4px**, padding horizontal 6px, sin borde, `nowrap` con elipsis | **12px**, 400, interlineado 120% | texto `--c-<col>TexPri` (tono oscuro), fondo `--ca-<col>BacTerTra` (translúcido) | "Urgent": texto `#655121` sobre `rgba(209,156,0,0.28)`; "Minor bug": `#6d3531` sobre `rgba(206,24,0,0.165)` |
| **Status** (encabezado de grupo del tablero)    | píldora: alto **20px**, radio **10px**, padding 7px/9px                                           | **14px**, 400                    | texto `--c-<col>TexPri`, fondo `--ca-<col>BacTerTra`                             | "To review": `#494846` sobre `rgba(28,19,1,0.11)`; "Validating": `#264a72` sobre `rgba(0,118,217,0.204)`    |
| Punto del Status                                | círculo de **8×8px**, radio 99px, margen derecho 5px                                              | —                                | `--c-<col>IcoAccPri`                                                             | gris `#8e8b86`                                                                                              |

- Ojo: las etiquetas **no usan** el color de texto "Sec" del texto coloreado sino el **"Pri"** (más oscuro), y como fondo el nivel **"Ter"** translúcido (más intenso que el resaltado de texto, que es "Sec").
- En el peek, las mismas etiquetas se ven a 14px (captura `capturas/bugtracker-peek.png`).
- Variables de píldoras encontradas [medido]: `--c-pil*`/`--ca-pil*`, con estados `Hov` (hover), `Pre` (presionado), `Sel` (seleccionado) y `Out` (contorno), solo para los "colores de sistema" **Blu/Red/Yel/Whi**. Por ejemplo, `--ca-pilBacBlu #2383e209`, `--c-pilIcoYel #ffb110` y `--c-pilSelBacRed #fdebec`/`#362422`. Parecen ser las píldoras de interfaz (filtros, insignias, estados de IA), no las etiquetas de usuario (sin confirmar).

### 2.5 Modo claro / oscuro / sistema

- Se cambia en Settings → **Preferences** → _Appearance_, con las opciones **Use system setting**, **Light** y **Dark**. Atajo: `cmd/ctrl+shift+L`. En móvil, Settings → Appearance. [help: account-settings]
- Hay además un ajuste **High contrast** que también ofrece "Use system setting" (existe el chunk `highContrast` en el bundle). [help: account-settings; medido en el bundle]
- Es una preferencia personal: no cambia lo que ven los demás y aplica a todos los espacios de trabajo de la cuenta. [notion.so/help/appearance-settings]
- Capturas: claro `capturas/demo-claro.png`, oscuro `capturas/demo-dark.png`.

---

## 3. Espaciado y layout

### 3.1 Bloques

- Cada bloque de texto mide **28px por línea**: 24px de interlineado más 2px de padding arriba y abajo. Entre bloques no hay margen extra, así que el ritmo vertical lo dan el padding y los márgenes superiores de los encabezados. [medido P1]
  - H2: el contenedor mide 67px para una línea de 31px, o sea unos 32px de aire encima.
  - H3: 58px para 26px.
- El callout tiene padding de 12px (P2) u 8px (P1) según la versión del bloque, radio **10px** y un icono de 24px. [medido]
- La sangría de listas y bloques anidados es de unos 24–26px por nivel (el bullet de 24px más su gutter; en P1 el texto de la lista arranca en x≈400 cuando el contenido arranca en 360). Valor exacto por nivel (sin confirmar).
- El divisor de contenido es `1px solid rgba(55,53,47,0.09)`.

### 3.2 Portada e icono [medido P1]

- **Portada**: ancho completo de la ventana (de borde a borde), con **alto de 270px** en escritorio (y=92→362). En móvil se ve proporcionalmente (captura `capturas/demo-movil.png`).
- **Icono de página**: **78×78px**, radio 0.25em. Se superpone a la portada (sobresale unos 40px hacia abajo) y queda alineado a la izquierda de la columna de 720px. Sin portada, el icono va arriba del título (P3). En móvil también mide 78px.
- En la barra superior y en las migas de pan, el icono de página mide 18×18px (P2).

### 3.3 Barra lateral (app con sesión: según documentación)

- Se redimensiona arrastrando el borde derecho. Se contrae o expande con el icono `<<`/`>>` o con **`cmd/ctrl+\`**. Al contraerla y pasar el mouse por el borde izquierdo aparece flotante (comportamiento conocido, sin confirmar en la fuente). [help: navigate-with-the-sidebar]
- Ancho por defecto: 240px según la medición del CSS histórico **(sin confirmar hoy)**. En la página pública de notion.site el árbol lateral ("Lock sidebar open") tiene ítems de **224px** de ancho, 30px de alto y radio 6px [medido P3].
- **Rediseño 2026 (Notion 3.4, opcional al principio)**: la barra lateral se organiza en **4 pestañas** (páginas/Home, chats con agentes, Meetings y notificaciones/Inbox) y cada sección se puede mostrar u ocultar. Internamente el proyecto se llamó "Slippery Slope" (aparecen chunks `LazierSlipperySlopeSidebarComponents` y `SidebarSimplificationCustomizationPanel` en el bundle). [release 2026-03-26; X de Akshay Kothari / Cole Bemis; medido en el bundle]
- Contenido actual según la ayuda:
  - Arriba: **Inbox** (con badge rojo), menú **New** (página, chat con IA o nota de reunión) y **Search** (`cmd/ctrl+K`).
  - Pestañas: **Home**, **Chats with Notion AI**, **Meetings**, **Library** y el selector de espacio de trabajo.
  - Secciones de Home: _Upcoming events, Recents, Favorites, Agents, Teamspaces, Shared pages, Private pages, Notion apps_.
  - Fijos abajo: _My Tasks, Library, Marketplace, Help, Trash_.
  - En la barra clásica: _Teamspaces, Shared, Private, Favorites_ (se pueden reordenar arrastrando) y abajo _Settings, Templates, Trash_. [help: navigate-with-the-sidebar]
- Al pasar el mouse por una página aparecen `•••` y `+` (subpágina). Al pasar por el título de una sección aparece `•••` (Sort: _Manual / Last edited_; Show: de 5 ítems a todos; _Move up/down_). [help]
- Fondo de la barra lateral: `--c-bacSec` (`#f9f8f7` / `#202020`); ítem seleccionado `#00000008`. [medido, tokens]

### 3.4 Barra superior (topbar)

- Alto **44px**, fondo transparente sobre la página [medido P1/P2]. La sombra aparece al hacer scroll (`--c-topAndShaCol: #0f0f0f1a 0 1px 0`).
- **Izquierda: migas de pan** con icono de 18px y título truncado con "…" (`🥊 dat.com-db / 🏀 Demo of all components on this we…`) [medido P1]. Por debajo de 600px de ancho, las migas se compactan (query `@container topbar-breadcrumb (width < 600px)`) [medido CSS].
- **Derecha, página pública sin sesión**: `Comments` (28×28) y `More actions` `•••` [medido P1]. En la plantilla publicada se ve una barra de plantilla con "Template by Notion" y el botón azul **Start with this template** [captura P3].
- **Derecha, app con sesión** (documentación): avatares de quienes tienen acceso (atenuados si no están viendo la página), botón **Share** (pestañas _Share_ y _Publish_), icono de comentarios, historial de actualizaciones (reloj), estrella de **favorito** y `•••`. Al pie del `•••` figura quién editó por última vez. [help: sharing-and-permissions]. Labels exactos del reloj y de la estrella **(sin confirmar)**.
- En la app hay chunks con nombres como `TopbarShareButton`, `TopbarPageAnalyticsMenu`, `TopbarLayoutInfoButton` y `desktopTopbar` [medido en el bundle].

### 3.5 Tabla de contenidos flotante

En páginas con varios encabezados aparece en el margen derecho una **columna de guiones horizontales** (una "minimapa" del índice). El guion activo es más largo y oscuro. Al pasar el mouse, se despliega el índice. Ver `capturas/demo-claro.png` (x≈1412). Comportamiento al pasar el mouse **(sin confirmar)**.

---

## 4. Iconos y portadas

- **Selector de icono** (botón _Add icon_ al pasar el mouse sobre el título): pestañas **Emoji**, **Icons** y **Upload**. El botón 🔀 elige uno al azar y _Remove_ lo quita. [help: customize-and-style-your-content]
  - Lo subido conviene que mida **280×280px** y se puede guardar en la _Emoji library_ del espacio de trabajo (emojis propios).
  - Emojis en línea con `:` + nombre (`:fire`).
- **Iconos de Notion** (desde agosto de 2022): biblioteca de iconos lineales monocromos con búsqueda. Al elegir uno se ofrece en los **10 colores** de la paleta. Se adaptan solos a claro/oscuro y sus colores son más saturados que los de texto (escala `palXxx500`). [notioneverything; matthiasfrank.de; YouTube "Notion's New Icons are Here!"]
  - En el bundle hay cientos de chunks `icon-*` (`icon-checkmark`, `icon-lock`, `icon-map`, `icon-lightBulbBright`…) [medido]. El diseñador Cole Bemis (autor de Feather Icons) está en el equipo de diseño de Notion [X].
- **Portadas**: botones _Add cover_ y _Change cover_ con pestañas **Gallery** (galería curada de Notion), **Upload**, **Link** y **Unsplash** (búsqueda). Algunas guías mencionan también generarla con IA (sin confirmar). [help; bullet.so; 2sync]
  - **Reposition**: se arrastra la imagen solo en vertical. No hay recorte ni escala.
  - Recomendación de Notion: imágenes de al menos **1500px de ancho**. Formatos JPG, PNG, GIF y WEBP. La portada es responsiva y recorta según la ventana. [guías de terceros que citan la UI]
- Iconos de callout: el mismo selector (emoji, icono o imagen de 280×280).

---

## 5. Patrones de interacción

### 5.1 Edición de bloques (escritorio)

- **Asa `⋮⋮` y botón `+`** en el margen izquierdo, solo al pasar el mouse por un bloque. `+` abre el menú de bloques. `⋮⋮` se arrastra para mover el bloque o se clickea para abrir el menú de acciones: _Turn into, Color, Copy link to block, Duplicate, Move to, Delete, Comment, Suggest edits, Edit with AI, Ask AI_, y _Word and character count_ si hay selección. [help: writing-and-editing-basics]
- **Menú `/`**: se filtra escribiendo (`/bullet`, `/duplicate`, `/red`). Arriba muestra los usados frecuente y recientemente, y se cierra con `esc`. [help]
- **Atajos Markdown al vuelo**: `#`/`##`/`###` + espacio para encabezados, `*`/`-`/`+` para viñeta, `[]` para to-do, `1.`/`a.`/`i.` para numerada, `>` para toggle, `"` para cita, y `**`, `*`, `` ` `` y `~` para el formato en línea. [help]
- **Selección por bloques**: arrastrando desde el margen se seleccionan bloques enteros (resaltado celeste). `Esc` selecciona el bloque actual, `shift+click` un rango, `cmd+shift+click` (Mac) un bloque suelto, y `shift+↑/↓` extiende la selección. Desde dentro de un bloque se selecciona texto parcial entre bloques (no funciona en Firefox). [help: writing-and-editing-basics; keyboard-shortcuts]
- **Arrastrar y soltar**: **guías azules** marcan dónde cae el bloque, incluido el anidado. `option/alt` mientras se arrastra duplica, y `cmd/ctrl+shift+flechas` mueve el bloque. Funciona también con filas de tabla y tarjetas de tablero o galería, y en la barra lateral. [help]
- **Placeholder** (texto en pseudo-elemento CSS `[contenteditable]:empty::after`, no está en el DOM):
  - Página nueva: **"Write, press 'space' for AI, or '/' for commands"** [DeepGuide; Skillshare 2025].
  - Línea vacía: **"Press 'space' for AI, '/' for commands…"** [LinkedIn Learning; GeekFrost; userstyles.world].
  - Título vacío: "New page" según una guía reciente (antes era "Untitled"). Se ve en gris muy claro (`#37352f26`). [pdfoutput.com; medido el token]
  - Texto exacto en español (sin confirmar).
- **Barra de formato flotante** al seleccionar texto (negrita, cursiva, enlace, color "A", comentario, IA). Contenido exacto (sin confirmar).

### 5.2 Navegación y apertura de páginas

- **Peek** de páginas de bases de datos, configurable por vista en _Layout → Open pages in_: **Side peek** (panel a la derecha con la base todavía usable), **Center peek** (modal centrado) o **Full page**. Por defecto, tabla, tablero, lista y línea de tiempo usan side peek, y galería y calendario usan center peek. [help: views-filters-and-sorts]
  - Captura de side peek: `capturas/bugtracker-peek.png`. El panel (`.notion-peek-renderer`) ocupa la **mitad derecha (720 de 1440px, medido)**, con los iconos `>>` (cerrar) y `↗` (expandir a página completa) arriba a la izquierda. Muestra el título grande, las propiedades en filas (icono de tipo + nombre en gris + valor) y "4 more properties" plegado. La tarjeta de origen queda resaltada con un borde azul.
  - Navegación entre ítems con `ctrl+shift+K/J` (Mac) o `ctrl+K/J` (Windows). [help: keyboard-shortcuts]
  - Center peek anima el ancho de la grilla en `0.2s ease-in-out` [medido CSS].
- **Hover cards / vista previa al pasar el mouse**: hay un chunk `hoverPreview` en el bundle [medido]. El aspecto y la demora quedan **(sin confirmar)**. Al pasar el mouse por los avatares se ven nombre, correo y última visita. [help: sharing-and-permissions]
- **Buscador**: `cmd/ctrl+K` o `cmd/ctrl+P` abre una ventana modal centrada con búsqueda y páginas recientes. `cmd/ctrl+F` busca dentro de la página. [help: keyboard-shortcuts]. Los filtros y el layout interno quedan **(sin confirmar)**: la página de ayuda devolvió 404.
- Otros atajos visibles: `cmd/ctrl+N` (página nueva), `cmd/ctrl+shift+M` (comentario), `cmd/ctrl+L` (copiar enlace), `cmd/ctrl+±` (zoom), `cmd/ctrl+alt+T` (abrir o cerrar todos los toggles) y `cmd/ctrl+opt+P` (modo presentación, beta 3.4). [help; Thomas Frank; release 2026-03-26]

### 5.3 Feedback, estados y movimiento

- **Toasts**: aparecen abajo al centro, oscuros, con un texto corto y a veces una acción ("Undo", "Copied link to clipboard") **(sin confirmar: no se pudo provocar sin sesión)**.
- **Estados vacíos**: hay componentes dedicados (por ejemplo `CollectionTasksEmptyStateModal` en el bundle) [medido]. Las páginas de error usan un icono lineal gris, un título corto en negrita, texto secundario gris y dos botones (uno secundario blanco con borde y otro primario azul `#2383e2`), por ejemplo "Continue to external site · Go back · Take me Home" (visto en una redirección de app.notion.com). En el formulario de P3 se ven placeholders "Your answer" y un chip gris "Submitting response anonymously".
- **Animaciones**: sutiles y cortas, con transiciones de 0.2s ease-in-out en el peek. El texto con efecto _shimmer_ (`.nds-shimmer-text`) para estados de carga de IA solo se activa con `prefers-reduced-motion: no-preference` [medido CSS]. El resto (menús, hover) aparece casi sin animación (sin confirmar duraciones).
- **Densidad**: alta pero espaciada:
  - Filas de menú y de barra lateral de unos 30px, pestañas de vista de 32px.
  - Texto de interfaz de 14px, texto de contenido de 16px/24px.
  - Mucho blanco alrededor de la columna de 720px.
  - Ítems de barra lateral con radio de 6px, etiquetas de 4px, callouts y tarjetas de 10px, pestañas de vista y píldoras de Status totalmente redondeadas, el link "Skip to content" de 16px.
- **Accesibilidad**: hay un link oculto "Skip to content" (azul `#2783de`, radio 16px) y aria-labels en la barra superior ("Comments", "More actions", "Lock sidebar open"). [medido]

---

## 6. Página nueva vacía

- Se crea con el icono 📝 o _New_ arriba de la barra lateral, o con `cmd/ctrl+N`. En móvil, con 📝 en la barra inferior. [help: create-your-first-page]
- Se ve el título vacío en gris claro (placeholder) y el cuerpo con el placeholder "Write, press 'space' for AI, or '/' for commands". Al pasar el mouse sobre el área del título aparecen _Add icon_, _Add cover_ y _Add comment_ (labels de versiones previas, conocidos; sin confirmar los actuales).
- Abajo de la página aparece un bloque **"Get started with"** con opciones. Las versiones recientes muestran **Ask AI, AI Meeting Notes, Database, Form, Templates** (pdfoutput.com, 2026), con `•••` para más (_Table_, _Database → New empty database_). La ayuda oficial menciona importar desde una app o archivo, usar una plantilla y crear una tabla. Las versiones viejas mostraban "Ask AI", "Journal" y "Table". **Cambia seguido** y la lista exacta actual queda (sin confirmar). [help: create-your-first-page; help: create-a-database; pdfoutput.com]

---

## 7. Vistas de base de datos (aspecto)

- **Tipos de vista**:
  - Según la ayuda: **Table, Board, Timeline, Calendar, List, Gallery, Chart**. [help: views-filters-and-sorts]
  - Además: **Feed**, **Map** y **Form** (P3 incluye un bloque `notion-form-block`), y **Dashboard** (3.4, marzo de 2026: KPI, gráficos y métricas en una página, para Business y Enterprise). [release 2026-03-26; medido P3]
- **Pestañas de vistas** arriba de la base: icono de tipo de vista + nombre, 14px/500, alto **32px**. La activa es una píldora con radio **20px**, padding 12px y fondo `--ca-bacIntTra` (`rgba(33,27,23,0.05)`); las inactivas van sin fondo en gris `#7d7a75` [medido P3]. A la derecha, iconos de filtro, orden y búsqueda (lupa) en gris [captura P3]. Con sesión aparece el botón azul **New** con flecha (sin confirmar en captura).
- **Tablero** [medido P3]:
  - **Columnas** de **260px** de contenido, padding 8px, separadas 12px, con esquinas inferiores de radio 10px y fondo translúcido del color del grupo (columna gris: `--ca-bacSecTra` = `rgba(66,35,3,0.03)`; la azul se ve celeste). Arriba van la píldora de Status y el contador.
  - **Tarjetas**: fondo `--c-bacEle` (blanco), radio **10px**, sin borde real. El contorno es una sombra de 1px más una sombra suave: `rgba(25,25,25,0.027) 0 4px 12px, rgba(25,25,25,0.02) 0 1px 2px, rgba(42,28,0,0.07) 0 0 0 1px`. Separación de 8px y `transition: background 100ms ease-out` en hover. Contienen icono + título, persona con avatar dibujado (Notion Faces) y etiqueta select.
  - Al pasar el mouse aparece un botón `•••` de 28×24px, radio 4px, fondo blanco y sombra `--c-shaOutMd`, que antes estaba en `opacity: 0` [medido; captura `capturas/bugtracker-peek.png`].
- **Tabla**: encabezados con **icono del tipo de propiedad + nombre** en gris y fondo de encabezado `#f7f6f3` (claro) [token]. Hover de fila `#37352f06` y `+ New` abajo. [help: intro-to-databases]
- **Galería**: tarjetas con vista previa (imagen de portada o contenido), tamaño configurable y `+ New` en una tarjeta vacía al final. [help]
- **Calendario**: grilla mensual con un `+` al pasar por un día, eventos sobre `--c-calIteBac` y abre en center peek. [help; tokens]
- **Línea de tiempo**: fondo `#fdfdfd`, franjas `--cd-timDarBac #f7f7f7` [tokens]. Abre en side peek.
- **Gráfico**: barras, líneas o dona. En P3 hay gráficos "Status per type" y "Overall status" con títulos en chips grises redondeados [captura P3].
- **Iconos por tipo de propiedad** (como se ven en el peek de P3): Status = círculo de puntos, Person = siluetas, Select = icono de lista o elegido por el usuario. Hay 22 tipos: _Text, Number, Select, Status, Multi-select, Date, Formula, Relation, Rollup, Person, File, Checkbox, URL, Email, Phone, Created time, Created by, Last edited time, Last edited by, Button, ID, Place_. [help: database-properties; captura]. El catálogo completo de iconos por tipo queda (sin confirmar).
- **Página de base de datos**: _Customize layout_ permite armar un módulo "Heading" con propiedades destacadas y aplicarlo a todas las páginas. [help: customize-and-style-your-content]

---

## 8. Móvil

- **Sin hover**: los controles `•••` y `+` están siempre visibles, no hay menú `/` (según la ayuda) y hay una barra de herramientas sobre el teclado con `+` (bloques), estilo y deshacer/rehacer. [help: writing-and-editing-basics; notion-for-mobile]
- Las columnas se apilan en una sola. No se pueden seleccionar varios bloques ni importar, y la configuración de cuenta, seguridad y facturación queda limitada. [help: notion-for-mobile]
- **Navegación**:
  - Clásica: barra inferior fija con 🏠 Home, 🔍 Search, 📥 Inbox y 📝 New page (iconos sin texto; el activo se ve más oscuro). [help: workspaces-on-mobile; inspireca.design]
  - 2026: navegación por pestañas con Home, AI Chats, Meeting Notes (calendario) e Inbox, alineada con la barra lateral nueva de escritorio. Si ya reemplazó a la barra inferior en todos los teléfonos queda (sin confirmar). [matthiasfrank.de/notion-updates; 21notion.com]
- La app de iPad se está reescribiendo de forma nativa: barra lateral, inbox, IA y búsqueda ya son nativos. [21notion.com]
- **Web móvil (página pública)** [medido P1, captura `capturas/demo-movil.png`]:
  - Barra superior de 44px con icono + título truncado, botón de compartir del sistema, logo de Notion en un recuadro y menú hamburguesa.
  - Márgenes de 18px, título de 28px, cuerpo de 16px/22px, icono de página de 78px y portada a sangre.
  - Banner amarillo "Anyone with a Notion account can comment on this page." con el botón "Sign up or login to comment".

---

## 9. Principios declarados y personalidad visual

- **Minimalismo y neutralidad**:
  - La interfaz es casi monocroma (grises cálidos sobre blanco o `#191919`) y el color se reserva para el contenido del usuario y para un único azul de acción (`#2383e2`).
  - El contenido usa la fuente del sistema, así que se ve "nativo" en cada plataforma.
  - Las alternativas Serif (Lyon) y Mono (iA Writer) dan un aire editorial.
- **Ilustraciones**:
  - Las creó **Roman Muradov**: blanco y negro, trazo gestual a mano, "un solo color, a veces uno secundario". La identidad se pensó en B/N y "el color se usa solo donde hace falta énfasis". [Skillshare de Muradov vía designcompass.org; notion.com/blog/the-thinking-behind-our-latest-brand-campaign]
  - **Notion Faces**: más de 500 partes dibujadas en ese estilo para armar avatares, que se ven en P3 como avatares de personas. [designcompass.org; captura P3]
  - Campaña 2024 "Think it. Make it." (con el estudio Buck): acerca a los personajes y suma colores primarios. [It's Nice That; blog de Notion]
- **Microcopy**: inglés coloquial, corto y en segunda persona, a veces con humor:
  - "Spotted something that doesn't feel right? Let the team know and we will get to it asap!"
  - "Tell us more!"
  - "Finally, a proper presentation mode!" y "the fabled 'tabs' block" en las notas de versión.
  - Nombres internos juguetones: "Slippery Slope", "Applecart", "WaxPaper" (`--ca-popWaxPapBac`). [capturas P3; release 2026-03-26; bundle]
  - Las notas de versión nombran a los diseñadores ("Randy and Cole on our design team").
- Notion no publica un documento formal de "principios de diseño" que se haya encontrado. Lo que hay son declaraciones dispersas en el blog, en la campaña de marca y en las notas de versión **(sin confirmar que exista uno oficial)**.

---

## 10. Capturas

| Archivo                                                           | Qué muestra                                                                                                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `capturas/demo-claro.png`                                         | Página pública en modo claro: portada, icono de 78px, título de 40px, callout gris, H2/H3, los 10 colores de texto y el índice flotante a la derecha                |
| `capturas/demo-claro-full.png`                                    | La misma página completa (scroll), con todos los bloques                                                                                                            |
| `capturas/demo-dark.png`                                          | La misma página en modo oscuro real (`prefers-color-scheme: dark`)                                                                                                  |
| `capturas/demo-movil.png`                                         | La misma página en un viewport de iPhone 13                                                                                                                         |
| `capturas/colorref-light.png`, `capturas/colorref-light-full.png` | Página de texto con callout y menciones (P2), en claro                                                                                                              |
| `capturas/bugtracker-light-1440.png`                              | Plantilla oficial: barra de plantilla, pestañas de vistas con iconos, tablero con columnas de color, píldoras de estado, etiquetas select y formulario a la derecha |
| `capturas/bugtracker-peek.png`                                    | Side peek abierto desde una tarjeta: propiedades con iconos y la tarjeta en hover con `•••`                                                                         |
| `capturas/bugtracker-hover-fila.png`                              | Tarjeta de tablero en estado hover                                                                                                                                  |
| `capturas/bugtracker-tablero-light.png`                           | Tablero después de cerrar el peek (estado normal)                                                                                                                   |
| `capturas/scrum-light-1440.png`                                   | Plantilla de terceros en full width (contenido a 96px de los bordes)                                                                                                |

Datos crudos de las mediciones (JSON) en la misma carpeta: `tokens-demo-light.json`, `tokens-demo-dark.json` (variables resueltas por tema), `extra-demo.json` (reglas `.layout`, @font-face), `demo-demo.json`, `medidas-colorref-light.json` y `pills-bugtracker-light.json` (etiquetas, tarjetas, pestañas, peek).

---

## Fuentes

**Mediciones propias (Playwright, 17/12/2026)**

- P1: https://www.notion.so/Demo-of-notion-x-and-all-components-on-this-website-fc2bb9a60fde401c9bab64d1eb8b939f (redirige a app.notion.com/p/thi-cs/…)
- P2: https://thomasfrank.notion.site/Color-Reference-0877519165f34930ad1fe53071e54155
- P3: https://notion.notion.site/Bug-Tracker-10eefdeead058043ae2ecd212b6f75b9
- https://elemental-accordion-08e.notion.site/Scrum-System-43dedf44cfc5835aa624014219fe71f4
- Bundles JS de app.notion.com (`/_assets/app-*.js`): nombres de chunks

**Centro de ayuda y notas de versión de Notion**

- https://www.notion.com/help/customize-and-style-your-content
- https://www.notion.com/help/writing-and-editing-basics
- https://www.notion.com/help/navigate-with-the-sidebar
- https://www.notion.com/help/views-filters-and-sorts
- https://www.notion.com/help/intro-to-databases
- https://www.notion.com/help/database-properties
- https://www.notion.com/help/keyboard-shortcuts
- https://www.notion.com/help/account-settings
- https://www.notion.so/help/appearance-settings
- https://www.notion.com/help/sharing-and-permissions
- https://www.notion.com/help/create-your-first-page
- https://www.notion.com/help/create-a-database
- https://www.notion.com/help/notion-for-mobile
- https://www.notion.com/help/workspaces-on-mobile
- https://www.notion.com/releases/2026-03-26 (Notion 3.4: barra lateral nueva, H4, tabs, presentación, dashboards)
- https://www.notion.com/releases/2020-02-19 (barra inferior móvil)
- https://www.notion.com/blog/the-thinking-behind-our-latest-brand-campaign

**Terceros**

- https://matthiasfrank.de/en/notion-colors/ (hex de colores, actualizado el 13/12/2026)
- https://matthiasfrank.de/en/notion-updates/
- https://themeandcolor.com/blog/notion-dark-mode-colors (superficies del modo oscuro, 2026)
- https://embednotion.com/blog/notion-colors (paleta vieja)
- https://www.notioneverything.com/blog/notion-icons y https://www.youtube.com/watch?v=4jQEL9-9uYE (iconos de Notion, 2022)
- https://bullet.so/blog/how-to-add-notion-cover-image-size/, https://2sync.com/blog/notion-covers (portadas)
- https://notion.sites.deepguide.ai/docs/pages-content-creation/create-new-page, https://www.geekfrost.com/enable-and-use-notion-ai/, https://userstyles.world/style/9202/notion-hide-placeholder-text, https://www.linkedin.com/learning/learning-notion-22387995/use-notion-ai-to-generate-text-blocks (placeholders)
- https://www.pdfoutput.com/blog/difference-between-notion-pages-databases-and-templates ("Get started with")
- https://gist.github.com/rajatkumar/af87e1cbeaeafc499576da4069db9bf0, https://gist.github.com/dragonwocky/bef8b9f5e116e5281588081c7a7ec9c4, https://userstyles.world/style/12608/notion-so-basic-boost-dark (stacks Serif y Mono)
- https://github.com/administrakt0r/design-systems/blob/main/designs/notion.design.md (fuentes del sitio de marketing)
- https://designcompass.org/en/2025/01/20/notion/, https://www.itsnicethat.com/articles/buck-notion-graphic-design-illustration-project-170724 (ilustraciones)
- https://x.com/colebemis/status/2021766002917376058 (rediseño de la barra lateral)
- https://inspireca.design/blog/best-bottom-navigation-bar-design-examples, https://21notion.com/en/notion-updates/ipad-native-app (móvil)
- https://thomasfrank.notion.site/10-Notion-Keyboard-Shortcuts-You-Need-to-Know-cb1937d4eb424d97a3d96d3777ca78c9 (atajo de toggles)
