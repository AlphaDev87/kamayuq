# Notion: bases de datos (relevamiento, diciembre de 2026)

Relevamiento de las bases de datos de Notion tal como están documentadas al 17/12/2026. Las fuentes principales son el centro de ayuda oficial (notion.com/help), el changelog (notion.com/releases) y, cuando la ayuda no alcanza, la referencia de la API (developers.notion.com), porque la API refleja el modelo de datos real. Lo que no se pudo confirmar en una fuente va marcado **(sin confirmar)**. Lo que sale solo de la API o de guías de terceros también se indica.

---

## 1. Conceptos

Fuentes: https://www.notion.com/help/intro-to-databases · https://www.notion.com/help/data-sources-and-linked-databases · https://www.notion.com/help/customize-your-database · https://developers.notion.com/docs/upgrade-guide-2025-09-03

### 1.1 Qué es una base

- Una base es una **colección de páginas**. Cada ítem (fila de tabla, tarjeta de tablero, evento de calendario) **es una página de Notion completa**: arriba tiene propiedades y abajo cuerpo libre con cualquier bloque, incluso subpáginas y otras bases.
- Si arrastrás contenido que no es página adentro de una base (viñetas, to-dos), **se convierte en páginas**.
- Una base nueva arranca como **tabla**. La propiedad **título** (Name) no se puede borrar, solo renombrar y mover: es la que da acceso a la página.
- Desde la tabla, cada página se abre con el botón OPEN que aparece en la primera columna. En lista se abre con clic en el título, y en tablero, calendario y galería con clic en la tarjeta.
- **Caso borde**: con más de 1.000 ítems, las páginas nuevas pueden aparecer en el medio de la colección en vez de al final, por cómo se indexan y ordenan las colecciones grandes.
- Menú contextual de un ítem (clic derecho): Delete, Duplicate, Copy link, Rename, Move to (a otro workspace o página, donde queda como subpágina) y Edit property.

### 1.2 Base completa (full page) vs inline

|                   | Full page                                                                                      | Inline                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Dónde vive        | Es una página en la barra lateral                                                              | Es un bloque dentro de otra página (en el sidebar aparece como subpágina de esa página) |
| Controles         | Siempre visibles                                                                               | Ocultos hasta pasar el mouse                                                            |
| Conversión        | Arrastrarla dentro de otra página (queda como subpágina) y después `⋮⋮` → **Turn into inline** | `⋮⋮` y arrastrar al sidebar como página de primer nivel; o expandir con `⤢`             |
| Vistas en sidebar | Las vistas aparecen anidadas, con un `•`                                                       | —                                                                                       |

- Duplicar una base: **Duplicate with content** o **Duplicate without content** (solo la estructura).
- Al duplicar una base, sus **relaciones bidireccionales pasan a unidireccionales** (después se pueden volver a hacer bidireccionales).

### 1.3 Fuentes de datos (data sources), cambio de 2025

- Desde el **3/9/2025**, una **base es un contenedor de una o más fuentes de datos**, y cada fuente contiene páginas. Antes cada base tenía exactamente una fuente y la API mezclaba los dos conceptos. La API nueva (versión `2025-09-03`) separa `/v1/databases` (contenedor) de `/v1/data_sources` (tabla), y las propiedades viven en la fuente.
- "Every database is made up of at least one data source." Ejemplos oficiales: un CRM con contactos, empresas, deals y actividades en una sola base; gestión de proyectos con miembros, proyectos, tareas y recursos; recruiting con candidatos, roles, departamentos y entrevistas.
- Para agregar una fuente: ícono de sliders → **Manage data sources** → **Add data source** (nueva) o **Link existing data source**. Ahí mismo está **Copy data source ID**.
- **Sources** (originadas en esta base): se pueden **Move to** (mover a otra ubicación) o mandar a la papelera.
- **Linked** (fuentes de otra base): la `X` quita solo el vínculo. Las vistas, filtros, orden y agrupaciones creadas sobre una fuente vinculada **no afectan la original**. En cambio, editar el título, las propiedades o las páginas de la fuente **sí se refleja en la original**.
- Mover una fuente:
  - a otra base, pasa a ser fuente de esa base;
  - a una página, queda como base nueva en esa página.
  - Las vistas se pueden llevar con la fuente o dejar donde estaban; las que quedan **se vuelven vistas enlazadas**. El destino recibe una vista de tabla nueva.
- Permisos de mover: la misma página dice "Can edit" en un lugar y "Full access" en otro (contradicción de la fuente).
- **No se puede dar un nivel de acceso distinto por fuente** dentro de la base. Una fuente vinculada respeta el acceso de su base original. Si compartís una página que contiene una fuente vinculada, quien la recibe necesita acceso a la base original para verla.
- Las reglas de acceso por persona (page-level access) **sí** pueden ser distintas por fuente (§13.3).
- Los **formularios** solo se pueden agregar en la base que contiene la fuente (no sobre una fuente "Linked").
- Las **wikis no soportan** varias fuentes de datos (al menos en el lanzamiento de septiembre de 2025, según el FAQ de la API).
- No hay límites numéricos documentados de fuentes por base **(sin confirmar)**.

### 1.4 Vistas enlazadas (linked views / linked databases)

- `/linked` → **Linked view of data source**: muestra en otra página una "copia" de la base que se puede filtrar y ordenar distinto sin tocar la original.
- Recomendación de rendimiento: en vez de muchas bases inline en una página, usar **una sola base enlazada** con varias vistas que apunten a distintas fuentes. Así solo la vista abierta "escucha" cambios.
- Un usuario con **Can edit content** puede crear bases enlazadas y editar vistas, filtros y orden en ellas, aunque en la base original no pueda.
- Las reglas de acceso por persona se aplican también en las vistas enlazadas. Una vista enlazada es la forma de darle a alguien acceso solo a "sus" filas sin abrirle la base (§13.3).

### 1.5 Configuración de la base (Database settings)

Requiere **Can edit** o más. Aplica a toda la base, no a una vista.

- **Lock database**: se pueden seguir cargando datos, pero no cambiar vistas ni propiedades. Cualquiera con edición puede activarlo o desactivarlo; es un resguardo contra cambios accidentales, no un permiso.
- **Edit properties** (buscar, crear, duplicar, borrar y **Deleted properties** para restaurar).
- **Automations**.
- **Sub-items / Sub-tasks**, **Dependencies**, **Sprints** (este último solo en bases de tareas).
- **Connections**.
- **Customize page layout**.
- **Turn into Tasks / Undo Task database**.
- Si la base está bloqueada, las automatizaciones pueden no dispararse (FAQ de automatizaciones).

### 1.6 Base de tareas (Task database) y sprints

Fuente: https://www.notion.com/help/sprints

- **Turn into Tasks**: hay que mapear (o crear) las propiedades de **estado, responsable y fecha de vencimiento**. Las tareas asignadas a vos aparecen en **My tasks** (widget de Home).
- **Sprints** (solo en bases de tareas). Al activarlos se crean un **Sprint board** con las vistas Current Sprint, Sprint planning y Backlog, y una base **Sprints** con vista timeline.
- Configuración de sprints:
  - duración de 1 a 8 semanas;
  - día de inicio;
  - qué pasa con las tareas incompletas: pasan al siguiente sprint, vuelven al backlog o se quedan;
  - **Automated sprints**: cierre y arranque automáticos.
- Al completar un sprint: Current pasa a Last, el Last anterior pasa a Past, Next pasa a Current, y se crea un Next si no existe.
- Las fechas de los sprints no se pueden editar a mano.
- **Turn off sprints borra para siempre** la base de sprints, el board y las relaciones.

### 1.7 Página de base: personalización y layouts

Fuentes: https://www.notion.com/help/intro-to-databases · https://www.notion.com/help/layouts

- **Customize page**: cada propiedad puede estar en **Always show**, **Hide when empty** o **Always hide**. Las ocultas se agrupan en un ítem al pie. Backlinks: Expanded, Show in popover u Off. Comentarios: Expanded u Off.
- **Layouts** (desde octubre de 2024): se aplican a **todas las páginas de la base** (no por página ni por vista) y requieren Can edit. Partes del layout:
  - **Heading** con hasta **15 propiedades fijadas** (pinned).
  - **Main page**.
  - **Property group** (uno por layout, organizable en secciones, con búsqueda de propiedades que no distingue mayúsculas).
  - **Details panel** lateral.
  - **Módulos**: propiedades destacadas como bloques propios.
- Estructura del layout: **Simple** o **Tabbed**. En la tabbed hay una pestaña Content y otras pestañas con vistas de otras bases, por ejemplo las tareas del proyecto.
- Opciones del layout: comentarios inline Default o Minimal, mostrar u ocultar discusiones, íconos de propiedad, ancho completo.
- **Apply to all pages** y **Reset to original page layout** (este último no borra propiedades).
- No se puede mover ni quitar el Heading ni quitar el Property group. Algunas propiedades (Relation) no se pueden mover al panel.

### 1.8 Límites de tamaño y rendimiento

Fuente: https://www.notion.com/help/optimize-database-load-times-and-performance

| Límite                           | Valor                                                                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Filas por base                   | **250.000**. Cerca del límite aparece una advertencia; al llegar, no se pueden agregar filas y la operación da error                          |
| Propiedades por base             | **500** (error al intentar crear la 501)                                                                                                      |
| Datos de propiedades por página  | **2,5 MB** en total. No cuentan los archivos subidos, las fórmulas, los rollups, el cuerpo de la página ni la cantidad de propiedades         |
| Esquema de la base               | **1,5 MB** para la estructura total: propiedades, opciones de select, longitud de las fórmulas                                                |
| Propiedades borradas en papelera | hasta 1,5 MB; después hay que borrarlas para siempre                                                                                          |
| Relaciones bidireccionales       | si una misma página de A se referencia **10.000 veces** en B, la referencia siguiente no se refleja en A                                      |
| Archivos                         | Free: 5 MB por archivo y 512 MB por workspace. Pago: 5 GB por archivo (Plus: 256 GB + 5 GB por miembro; Business: 512 GB + 10 GB por miembro) |

- Pasado el límite, "new changes to your database will not be saved".
- Qué la hace más lenta: muchas páginas, muchas propiedades visibles, y ordenar o filtrar por título, texto, fórmula o rollup. También las cadenas de fórmulas que dependen de rollups.
- Qué ayuda: filtrar por propiedades simples (select, multi-select, status, número, fecha), filtrar por Created time para excluir páginas viejas, ocultar propiedades y no poner muchas bases inline en páginas de mucho tráfico.

---

## 2. Tipos de propiedad

Fuentes: https://www.notion.com/help/database-properties · https://developers.notion.com/reference/property-object · https://www.notion.com/help/sprints · https://www.notion.com/help/maps · https://www.notion.com/help/wikis-and-verified-pages

### 2.1 Tabla general

| Propiedad                                | Qué guarda / configuración                                                                                            | Editable         | Tipo en fórmulas                               |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------- |
| **Título** (Name/Title)                  | Texto; exactamente una por fuente, con id fijo `title`; no se puede borrar                                            | Sí               | Text                                           |
| **Texto** (rich_text)                    | Texto con formato. Opción **Wrap text**                                                                               | Sí               | Text                                           |
| **Número**                               | Formato (lista en §2.2), decimales, **Show as** Number, Bar o Ring                                                    | Sí               | Number                                         |
| **Select**                               | Una opción de una lista. Opciones con nombre, color y descripción (API)                                               | Sí               | Text                                           |
| **Multi-select**                         | Cero o más opciones                                                                                                   | Sí               | Text (list)                                    |
| **Status**                               | Opciones dentro de 3 grupos fijos (§2.3)                                                                              | Sí               | Text                                           |
| **Fecha**                                | Fecha o rango, hora opcional, zona horaria, recordatorio (§2.4)                                                       | Sí               | Date                                           |
| **Persona** (people)                     | Miembros, invitados o grupos                                                                                          | Sí               | Person (list)                                  |
| **Archivos y medios**                    | Varios archivos por celda (subidos o link embebido), reordenables. Menú: Delete, Download, Full screen, View original | Sí               | — (antes de Formulas 2.0 se convertía a texto) |
| **Casilla** (checkbox)                   | true/false                                                                                                            | Sí               | Boolean                                        |
| **URL**                                  | Se abre en pestaña nueva                                                                                              | Sí               | Text                                           |
| **Email**                                | Abre el cliente de correo                                                                                             | Sí               | Text                                           |
| **Teléfono**                             | Ofrece llamar                                                                                                         | Sí               | Text                                           |
| **Fórmula**                              | Expresión (§5)                                                                                                        | No (calculada)   | según el resultado                             |
| **Relación**                             | Vínculo a páginas de otra fuente o de la misma (§3)                                                                   | Sí               | Page (list)                                    |
| **Rollup**                               | Agregado sobre una relación (§4)                                                                                      | No               | Number, date o lista, según la configuración   |
| **Created time / Created by**            | Automáticas, no editables                                                                                             | No               | Date / Person                                  |
| **Last edited time / Last edited by**    | Automáticas, se actualizan con cada edición                                                                           | No               | Date / Person                                  |
| **Botón**                                | Ejecuta acciones (§10)                                                                                                | —                | —                                              |
| **ID** (unique_id)                       | Número autoincremental con prefijo opcional (§2.5)                                                                    | No               | Text (`PREFIJO-123`)                           |
| **Lugar** (place)                        | Ubicación (§2.6)                                                                                                      | Sí               | (sin confirmar)                                |
| **Verificación**                         | Estado verificado/vencido de la página; agrega una propiedad Owner (§2.7)                                             | Sí (con permiso) | (sin confirmar)                                |
| **Sub-item / Parent item**               | Autorrelación especial que crea la función de sub-ítems (§3.4)                                                        | Sí               | Page (list)                                    |
| **Dependencias** (Blocked by / Blocking) | Autorrelación que crea la función de dependencias (§3.5)                                                              | Sí               | Page (list)                                    |
| **Sprint**                               | Relación con la base de sprints, cuando están activados                                                               | Sí               | Page (list)                                    |
| **Respondent**                           | La crea un formulario nuevo para registrar quién respondió (§9)                                                       | —                | (sin confirmar)                                |

- Cualquier propiedad se puede ocultar o mostrar **por vista** (Property visibility, ícono 👁️).
- Al editar una propiedad desde el encabezado de la columna: renombrar, cambiar tipo, filtrar, ordenar, calcular, Insert left/right, duplicar o borrar.
- Las propiedades borradas se restauran desde Edit properties → Deleted properties.
- **ID no se puede convertir** desde ni hacia otro tipo, y hay **una sola por base** (help/sprints, según terceros que citan la ayuda).
- **Comentarios en propiedades**: solo desde la vista de tabla o desde la página abierta, y solo si la propiedad ya tiene valor. No se puede comentar en título, fórmula, rollup, botón ni ID. En la casilla solo se comenta desde la página abierta.
- **Notion AI Autofill** (Business y Enterprise):
  - **Basic**: usa solo el contenido de la página y funciona con text, select y multi-select. Corre al crear la página, al actualizarla o en ambos casos, y tiene un botón "Run AI Autofill now".
  - **Custom Agent Autofill**: consume créditos, puede buscar en la web o en el workspace y puede correr de forma recurrente. No puede llenar fórmula, rollup, archivo, botón ni ID. Fuente: https://www.notion.com/help/autofill

### 2.2 Número

- Formatos (enum de la API): `number`, `number_with_commas`, `percent` y monedas: dólar (US, australiano, canadiense, de Singapur, de Hong Kong, neozelandés), euro, libra, yen, rublo, rupia india, won, yuan, real, lira, rupia indonesia, franco, corona sueca, corona noruega, corona danesa, peso mexicano, rand, dólar taiwanés, zloty, baht, forint, corona checa, shekel, peso chileno, peso filipino, dirham, peso colombiano, riyal, ringgit, leu, **peso argentino**, **peso uruguayo**, sol peruano, dong, rupia pakistaní, naira y **bitcoin**. El formato **solo afecta la visualización**, no el valor guardado.
- Decimales configurables.
- **Show as: Number / Bar / Ring**. Con Bar o Ring se elige **Color**, **Divide by** (el valor que equivale al 100 %) y **Show number**. Funciona en número, fórmula numérica y rollup numérico. Fuente: guías de terceros, consistentes entre sí; la ayuda oficial solo dice "formatted as currency or progress bars". Las barras de progreso se anunciaron en el release del 11/8/2022.
- Desde el **27/4/2026** los **rollups** también admiten formato numérico (USD, EUR, porcentaje) y decimales (release 2026-04-27).

### 2.3 Status

- Tres **grupos fijos**: **To-do**, **In progress** y **Complete**. No se pueden crear grupos de primer nivel, ni borrar o renombrar los grupos (respuesta de @NotionHQ en agosto de 2025 y guía oficial).
- Dentro de cada grupo se agregan opciones ilimitadas (con nombre y color) y se pueden mover entre grupos.
- Opciones por defecto al crearla: `Not started` (To-do), `In progress` (In progress) y `Done` (Complete). Hay una **opción por defecto** (`default_option`) que se aplica cuando la página no tiene estado explícito (API).
- Se puede **mostrar como select o como casilla**. Como casilla, todo lo que está en To-do aparece sin marcar. Fuente: guía oficial del status.
- Filtros: por opción y también por **grupo**. En la API, `group_equals`/`group_does_not_equal` existen desde 2026.
- En fórmulas solo se comparan opciones, no grupos (fuente de terceros).
- Agrupar un tablero por status se puede hacer por opción. Agrupar por grupo de status **(sin confirmar)**.
- Las bases de tareas exigen una propiedad status.

### 2.4 Fecha

- Valor: `start`, `end` opcional (rango) y `time_zone` (API).
- Opciones en el selector:
  - **End date** (rango);
  - **Include time**;
  - **Remind** (recordatorio, con anticipación configurable, por ejemplo 30 minutos antes);
  - **Date format & timezone**;
  - **Clear**.
- Recordatorios:
  - Aparecen en Inbox (filtro Updates) y como push en desktop; en mobile llegan dentro de los 5 minutos.
  - Si Notion no está abierto, se manda push y **email**.
  - En una base, el recordatorio es para vos; **no se pueden poner recordatorios para otra persona dentro de una base**, solo en páginas.
  - **No hay recordatorios recurrentes**.
  - Fuente: https://www.notion.com/help/reminders
- **No hay un formato de fecha por defecto configurable** para la propiedad (FAQ de calendarios).
- Formatos disponibles: Full date, Month/Day/Year, Day/Month/Year, Year/Month/Day y Relative **(sin confirmar, no figuran en la ayuda)**.
- El inicio de semana (domingo o lunes) depende de la región y se cambia en Settings → Preferences → Start week on Monday. Afecta al selector de fechas y al calendario.
- Sincronización bidireccional con **Notion Calendar**: "Open in Calendar", y desde noviembre de 2025 se pueden editar propiedades de texto desde Calendar.

### 2.5 ID único

- Se asigna automáticamente a **todas** las páginas existentes y futuras. **Arranca en 1**, cuenta también las páginas borradas y **nunca cambia**. No se puede escribir.
- **Prefijo** opcional: Add ID prefix. Se genera automáticamente a partir del teamspace y la base, y se cambia con Update ID Prefix.
- Con prefijo, la página tiene **URL corta**: `notion.so/TASK-123`. Sin prefijo no hay URL corta.
- Según la API, el número es único dentro de la fuente de datos.
- Según una fuente de terceros que cita la ayuda: el prefijo se muestra siempre en MAYÚSCULAS, **el mismo prefijo no puede usarse en dos bases** y hay una sola propiedad ID por base.
- Filtros numéricos: =, ≠, >, ≥, <, ≤ (API).
- En fórmulas es Text: `prop("Task ID").split("-").last()` devuelve el número.

### 2.6 Lugar (place)

Fuente: https://www.notion.com/help/maps (lanzado con Notion 3.1, noviembre de 2025)

- Se carga con la ubicación actual, con el nombre de un lugar o con una dirección. La búsqueda de direcciones usa un **proveedor externo**, así que la calidad varía por región.
- Valor (API): `lat`, `lon`, `name`, `address`, `aws_place_id` y `google_place_id`.
- **Filtro y orden son de texto**: por texto contenido en el nombre o la dirección, y orden alfabético.
- Convertir un texto con direcciones a lugar puede requerir limpiar las direcciones.
- Si creás una vista de mapa sin propiedad lugar, se crea una automáticamente.
- No calcula distancias.

### 2.7 Verificación

Fuente: https://www.notion.com/help/wikis-and-verified-pages

- Business y Enterprise, en bases que no son wiki. Las wikis la traen de serie.
- Al agregarla se crea también una propiedad **Owner** (persona). Configuración del Owner:
  - **Limit**: 1 persona o sin límite;
  - **Default**: el creador de la página o ninguno.
- Se verifica **hasta una fecha** o **indefinidamente**. Al vencer, se avisa al dueño por inbox y por email.
- Hace falta Can edit o Full access para verificar.
- Las páginas verificadas muestran un check azul en menciones y en la búsqueda, y tienen prioridad en búsqueda y citas de IA.
- Filtro: `verified`, `expired` o `none` (API).

### 2.8 Persona

- Se taguean miembros, invitados o **grupos**. Hay notificación al mencionar; los grupos no se notifican por defecto.
- En formularios y en propiedades como Owner existe un límite de cantidad (1 o sin límite).
- Base para los permisos por página (§13.3) y por columna (§13.4).
- Filtro con **"Me"**: `contains "me"`, que se resuelve al usuario que mira (API; en la UI es la opción "Me").

### 2.9 Formato condicional (conditional color)

- Por vista, requiere **Can edit content** o más.
- Reglas: propiedad + condición + color de fondo de página. Si la propiedad es select o status, puede tomar por defecto el color de la opción.
- Vistas: Table, Calendar, Timeline, List, Board y Feed.
- Propiedades: select, multi-select, status, título, texto, número, fecha, persona, casilla, fórmula, relación y rollup. Fórmulas, relaciones y rollups se sumaron en noviembre de 2025.
- **Solo en tabla** se puede aplicar a la celda en vez de a toda la fila ("Apply to"). En las demás vistas colorea todo el fondo de la página o tarjeta.
- Duplicar una vista copia las reglas.

---

## 3. Relaciones

Fuentes: https://www.notion.com/help/relations-and-rollups · https://www.notion.com/help/tasks-and-dependencies · https://developers.notion.com/reference/property-object

### 3.1 Uni vs bidireccional

- Entre dos bases distintas la relación se crea **unidireccional** por defecto (`single_property` en la API).
- Con el toggle **Show on [base relacionada]** se crea la propiedad espejo en la otra base (`dual_property`) y los cambios se sincronizan en ambos sentidos.
- Para cambiar la base destino, se vuelve a elegir Relation como tipo.
- Duplicar una base convierte sus relaciones bidireccionales en unidireccionales.
- Exportar a CSV convierte las relaciones en **URLs en texto plano**, y no se pueden restaurar reimportando.

### 3.2 Autorrelación (This database)

- Con **Two-way relation apagado** hay **una sola propiedad**, que funciona "en ambos sentidos": si agregás B en A, A aparece en B. **No es realmente unidireccional**.
- Con **Two-way relation encendido** hay **dos propiedades** (por ejemplo Next task / Previous task) que se actualizan mutuamente. Para tener una sola dirección: encenderlo y ocultar la propiedad que sobra (Hide in view).

### 3.3 Límites y visualización

- **Limit**: **1 page** o **No limit**.
- Visibilidad en la página: Always show, Hide when empty, Always hide.
- **Propiedades mostradas dentro de la relación**: desde `•••` en el selector se arrastran propiedades de la base relacionada a "Shown in relation" o "Hidden in relation". Aplica a todas las páginas de la base actual.
- Límite técnico: 10.000 referencias a la misma página en una relación bidireccional (§1.8).
- Un formulario puede limitar la cantidad de selecciones en preguntas de relación.
- Relaciones, y rollups o fórmulas que dependen de relaciones, **no se ven** si el usuario no tiene acceso a la fuente relacionada (fuente de terceros sobre property access).
- Cantidad de páginas relacionadas que se ven en la celda antes de colapsar, por ejemplo "+N" **(sin confirmar)**.

### 3.4 Sub-ítems

- Se activan en Database settings → More settings → **Sub-items → Turn on sub-items**. Es una autorrelación Parent item / Sub-item. En **Advanced settings** se puede elegir otra propiedad como relación padre-hijo y activar "Show nesting toggle on title".
- Visualización según la vista:
  - tabla, lista y timeline: **Nested in toggle** o **Flattened list**;
  - tablero, calendario y galería: **Card property** o **Flattened list**.
- Cómo afectan los filtros:
  - tabla, lista y timeline: **Parents only** (con contador de hijos), **Parents and sub-items** o **Sub-items only**;
  - tablero, calendario y galería: solo Parents only.
- Al **mover** un ítem con hijos a otra base, se activan los sub-ítems en el destino. Si no tenés permiso para activarlos, los hijos se vuelven padres. Los hijos que no podés editar no se mueven.
- **Duplicar** copia el padre y todos los hijos. **Borrar el padre borra todos los sub-ítems.**
- Con páginas restringidas, la vista anidada conserva el árbol.
- Para que los gráficos cuenten los sub-ítems hay que usar Flattened list.

### 3.5 Dependencias

- Se activan en More settings → **Dependencies**. Crea relaciones Blocked by / Blocking, que se muestran como flechas en el timeline **(las flechas en el timeline, sin confirmar en la ayuda actual)**.
- **Corrimiento automático de fechas**:
  - **Shift only when dates overlap**: solo se corre si las fechas se superponen; la distancia entre tareas puede achicarse;
  - **Shift & maintain time between items**: si A bloquea a B y A se corre una semana, B también se corre una semana;
  - **Do not automatically shift**.
- Opción **Avoid weekends**: las tareas corridas no empiezan ni terminan en fin de semana.

---

## 4. Rollups

Fuentes: https://www.notion.com/help/relations-and-rollups · https://developers.notion.com/reference/property-object · release 2026-04-27

- Configuración: **relación** + **propiedad** de las páginas relacionadas + **cálculo** + **formato numérico** + **decimales**.
- **No se puede hacer rollup de un rollup**, para evitar ciclos.
- Un rollup **solo se puede ordenar si devuelve un número**.
- En tablas y tableros se puede aplicar un cálculo de pie de columna sobre un rollup ("aggregate rollups").

| Cálculo                                                   | Aplica a                        | Qué hace                                                                    |
| --------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------- |
| Show original                                             | cualquiera                      | Lista los valores tal cual (con la propiedad título equivale a la relación) |
| Show unique values                                        | cualquiera                      | Lista los valores distintos                                                 |
| Count all                                                 | cualquiera                      | Cuenta todos los valores, incluidos los vacíos                              |
| Count values                                              | cualquiera                      | Cuenta los valores no vacíos                                                |
| Count unique values                                       | cualquiera                      | Cuenta los valores distintos                                                |
| Count empty                                               | cualquiera                      | Páginas relacionadas con el valor vacío                                     |
| Count not empty                                           | cualquiera                      | Páginas relacionadas con valor                                              |
| Percent empty / Percent not empty                         | cualquiera                      | Porcentaje de páginas sin valor / con valor                                 |
| Sum, Average, Median, Min, Max                            | número                          | —                                                                           |
| Range                                                     | número                          | Max − Min                                                                   |
| Earliest date / Latest date                               | fecha                           | —                                                                           |
| Date range                                                | fecha                           | Lapso entre la fecha más temprana y la más tardía                           |
| Checked / Unchecked / Percent checked / Percent unchecked | casilla                         | **Solo en el enum de la API**; no figuran en la ayuda                       |
| Count per group / Percent per group                       | status o select (sin confirmar) | **Solo en el enum de la API** (`count_per_group`, `percent_per_group`)      |

- Los filtros sobre rollups (API): si el rollup es un array, se filtra con `any`, `every` o `none` más una condición del tipo interno. Si es fecha (earliest, latest o date range) se usa una condición de fecha, y si es número, una numérica.
- Show as Bar o Ring disponible si el resultado es numérico (guías de terceros).

---

## 5. Fórmulas (Formulas 2.0)

Fuentes: https://www.notion.com/help/formula-syntax · https://www.notion.com/help/formulas · https://www.notion.com/help/guides/new-formulas-whats-changed · https://developers.notion.com/reference/property-object

### 5.1 Qué cambió con Formulas 2.0 (2023)

- Editor **multilínea**, con tabulación y **comentarios** (`/* ... */`), chequeo de tipos y errores marcados en línea. Si se abre desde una fila, muestra una **vista previa en vivo** del resultado para esa fila. Panel izquierdo con propiedades, built-ins y funciones; panel derecho con la documentación del elemento.
- **Salidas ricas**: además de texto, número y booleano, ahora devuelve **páginas, fechas, personas y listas**.
- **Notación de punto** y métodos: `prop("Tags").length()`.
- **Acceso a propiedades de páginas relacionadas**: `prop("Tasks").filter(current.prop("Status") != "Done")`. En el editor nuevo las propiedades aparecen como "chips" por nombre (por ejemplo `Tasks.length()` en los ejemplos).
- **Variables** con `let` y `lets`.
- Migración: las fórmulas viejas que usaban rollup, persona, archivo o multi-select se convirtieron a texto para conservar la salida, por ejemplo `prop("Person").map(current.format()).join(", ")`.
- Límite de profundidad: puede referenciar fuentes relacionadas **hasta 2 saltos y 10 fuentes en total** (API, propiedad formula).
- **Notion AI** escribe, corrige y explica fórmulas (Business y Enterprise). No soporta bucles iterativos, **no existe `random()`** y no recuerda los prompts anteriores.
- Las fórmulas también se usan en **acciones** de botones, botones de base y automatizaciones (no en disparadores). Ahí aparece `Trigger page` y se puede acceder a sus propiedades con punto: `Trigger page.Parent item.first()`.

### 5.2 Tipos de datos

| Propiedad                                                                     | Tipo en fórmula                                                |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Título, Texto, Select, Status (sin confirmar), Email, URL, Teléfono, ID único | Text                                                           |
| Multi-select                                                                  | Text (list)                                                    |
| Casilla                                                                       | Boolean                                                        |
| Número                                                                        | Number                                                         |
| Fecha, Created time, Last edited time                                         | Date                                                           |
| Created by, Last edited by                                                    | Person                                                         |
| Persona                                                                       | Person (list)                                                  |
| Relación                                                                      | Page (list)                                                    |
| Rollup                                                                        | Number, date o lista de cualquier tipo, según la configuración |

### 5.3 Built-ins y operadores

- Matemáticos: `+ - * / % ^`. El `+` también concatena texto.
- Comparación: `== != > >= < <=`.
- Lógicos: `and`/`&&`, `or`/`||`, `not`/`!`.
- Ternario: `X ? Y : Z`, equivalente a `if(X, Y, Z)`.
- Booleanos: `true` y `false`.
- Listas literales: `[1, 2, 3]`.
- En funciones de lista: `current` (el ítem) e `index` (la posición).
- "Vacío": `0`, `""` y `[]` cuentan como vacíos para `empty()`.

### 5.4 Funciones por categoría

Todas las documentadas en la referencia oficial. Muchas se pueden usar como método (`x.fn()`).

| Categoría                | Funciones                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lógica y control**     | `if`, `ifs` (alternativa a ifs anidados), `empty`, `equal`, `unequal`, `let`, `lets`                                                                                                                                                                                                                                                                                                                                                                                                |
| **Texto**                | `length`, `substring(text, inicio, fin?)`, `contains`, `test` (regex), `match` (regex, devuelve una lista), `replace` (primera coincidencia, regex), `replaceAll` (regex), `lower`, `upper`, `repeat`, `link(label, url)`, `style`, `unstyle`, `format` (cualquier valor a texto), `trim`, `split`, `join`                                                                                                                                                                          |
| **Números y matemática** | `add`, `subtract`, `multiply`, `divide`, `mod`, `pow`, `sum` (acepta listas y argumentos sueltos), `min`, `max`, `mean`, `median`, `abs`, `round(x, decimales?)` (acepta decimales negativos: `round(1234,-2)=1200`), `ceil`, `floor`, `sqrt`, `cbrt`, `exp`, `ln`, `log10`, `log2`, `sign`, `pi`, `e`, `toNumber` (de texto, booleano o fecha; la fecha da milisegundos), `formatNumber(n, formato, decimales)` (por ejemplo `"usd"`; solo hay un ejemplo, sin descripción formal) |
| **Fecha y hora**         | `now`, `today`, `minute`, `hour`, `day` (día de la semana: 1 = lunes, 7 = domingo), `date` (día del mes), `week` (semana ISO, 1-53), `month`, `year`, `dateAdd`, `dateSubtract`, `dateBetween`, `dateRange(inicio, fin)`, `dateStart`, `dateEnd`, `timestamp` (ms desde 1970), `fromTimestamp` (descarta segundos y ms), `formatDate(fecha, patrón)`, `parseDate` (ISO 8601)                                                                                                        |
| **Persona**              | `name`, `email`                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Listas**               | `at`, `first`, `last`, `slice`, `concat`, `sort`, `reverse`, `join`, `split`, `unique`, `includes`, `find` (devuelve Empty si no encuentra), `findIndex` (-1 si no encuentra), `filter`, `some`, `every`, `map`, `flat` (aplana un nivel)                                                                                                                                                                                                                                           |
| **Página**               | `id` (id de la página actual o de la página que se le pasa)                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Estilo**               | `style(texto, estilos...)`: `"b"`, `"i"`, `"u"`, `"s"`, `"c"` (código) y colores `gray`, `brown`, `orange`, `yellow`, `green`, `blue`, `purple`, `pink`, `red`, más el sufijo `_background`. `unstyle(texto, estilos?)` sin estilos quita todos                                                                                                                                                                                                                                     |

- Unidades de `dateAdd`, `dateSubtract` y `dateBetween`: `years`, `quarters`, `months`, `weeks`, `days`, `hours`, `minutes`. **No hay segundos.**
- Tokens de `formatDate` documentados: `YYYY`, `MM`, `DD`, `h`, `mm`. Los ejemplos también usan `MMMM`, `D`, `Y` y `A`; el set completo de tokens no está listado. Se supone que sigue a Moment.js **(sin confirmar)**.
- `parseDate("2022-01-01T00:00Z")` respeta la zona horaria: el ejemplo oficial lo muestra como el 31/12 a las 16:00 en la zona del usuario.

### 5.5 Patrones con relaciones

```
prop("Tasks").length()                                           // cantidad de páginas relacionadas
prop("Tasks").filter(current.prop("Status") != "Done")           // páginas relacionadas filtradas
prop("Tasks").map(current.prop("Status")).filter(current == "Done").length()
id(prop("Relation").first())                                     // id de la primera relacionada
prop("Person").map(current.email()).join(", ")
lets(a, v1, b, v2, expresión)
```

### 5.6 Limitaciones conocidas

- No hay `random()`, ni bucles (solo `map`, `filter` y similares), ni recursión documentada.
- No se puede hacer rollup de un rollup, pero una fórmula sí puede leer un rollup o recorrer la relación directamente.
- Ordenar o filtrar por fórmulas pesadas degrada el rendimiento.
- La longitud de las fórmulas cuenta para el límite de 1,5 MB del esquema.
- Agrupar un tablero por fórmula: según el FAQ de tableros, "Not currently". El FAQ podría estar desactualizado **(sin confirmar)**.
- Los gráficos no pueden usar fórmulas que devuelven listas en los ejes.
- En automatizaciones, `dateAdd` con un campo vacío puede hacer fallar la ejecución.

---

## 6. Vistas

Fuentes: https://www.notion.com/help/views-filters-and-sorts · /tables · /boards · /lists · /galleries · /calendars · /timelines · /charts · /dashboards · /feeds · /maps · /forms

### 6.1 Reglas generales de las vistas

- Cada vista tiene **su propia configuración**: layout, propiedades visibles, filtros, orden, agrupación, subagrupación, color condicional, cómo se abren las páginas y plantilla por defecto.
- Se crean con `+` junto a las pestañas. Se renombran, duplican, borran, se copia su link y se reordenan arrastrando ("{#} more..." cuando son muchas). Las vistas de una base full page aparecen en el sidebar.
- Pestañas: **Display as** Icon only, Text only o ambos. **Es personal**: solo lo ve quien lo cambia (abril de 2026).
- **Open pages in**: **Side peek**, **Center peek** o **Full page**. Por defecto, tabla, tablero, lista y timeline abren en side peek; galería y calendario, en center peek.
- Las vistas de una misma base pueden mostrar **distintas fuentes de datos** (§1.3).
- **Lock views**: se activa desde el menú `•••`. Impide cambiar propiedades y vistas, pero no los datos. Cualquier editor puede desactivarlo.

### 6.2 Tabla comparativa de vistas

| Vista                           | Requisitos                                                                                                                               | Opciones de diseño principales                                                                                                                                                                                                                                                                                                                                                                                                                  | Reglas y límites                                                                                                                                                                                                                                               |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tabla**                       | —                                                                                                                                        | Columnas reordenables y redimensionables; **Wrap text** por propiedad (o en todas, sin confirmar); **Freeze up to column** (congela hasta esa columna); cálculos al pie; edición masiva (seleccionar filas → editar propiedad); agrupar y subagrupar; color por fila o por celda                                                                                                                                                                | El título no se puede borrar                                                                                                                                                                                                                                   |
| **Tablero (Board)**             | Agrupa por status por defecto; si no hay, por select, persona, multi-select o relación; si no hay ninguna, **crea una propiedad status** | Agrupar y **subagrupar**; **Color columns**; **Card size** S/M/L; **Card preview** (Page cover, Page content: primera imagen, o una propiedad de archivos); **Fit image**; Reposition; propiedades visibles en la tarjeta; ocultar columnas (Hide group); cálculo por columna (por defecto, la cantidad)                                                                                                                                        | El FAQ dice que no agrupa por fórmula; por relación sí, según el texto de creación (contradicción de la ayuda)                                                                                                                                                 |
| **Lista**                       | —                                                                                                                                        | Propiedades a la derecha; visibilidad y orden de propiedades                                                                                                                                                                                                                                                                                                                                                                                    | Minimalista; clic en el título abre la página                                                                                                                                                                                                                  |
| **Galería**                     | —                                                                                                                                        | Card preview (Page cover, Page content: primer bloque, propiedad de archivos); Fit image; Card size; se puede ocultar el título (quedan solo las imágenes)                                                                                                                                                                                                                                                                                      | Las tarjetas se reordenan arrastrando                                                                                                                                                                                                                          |
| **Calendario**                  | Una propiedad fecha                                                                                                                      | **Show calendar as** Month o Week; **Show calendar by** (qué propiedad fecha usar); arrastrar tarjetas entre días y estirarlas para rangos; propiedades visibles                                                                                                                                                                                                                                                                                | Recuerda el último rango visto; no se puede hacer scroll hacia atrás; vista diaria solo en mobile; inicio de semana por región                                                                                                                                 |
| **Timeline**                    | Una fecha **con rango**, o dos propiedades (inicio y fin)                                                                                | Escala de horas a años; **Show timeline by**; inicio y fin en propiedades separadas; **tabla lateral** opcional (`>>`/`<<`) con sus propias **Table properties** y cálculos; **Load limit**; Today; arrastrar bordes para cambiar la duración; flechas para ítems fuera de rango                                                                                                                                                                | Sin rango, no dibuja nada                                                                                                                                                                                                                                      |
| **Gráfico (Chart)**             | —                                                                                                                                        | Tipos: **barras verticales, barras horizontales, línea, dona, número**. Eje X (propiedad, orden, grupos visibles, Omit zero values); eje Y (Count u otra propiedad, Group by, **Cumulative**); estilo (paleta, altura de S a XL, grilla, nombres de ejes, etiquetas de datos, línea suave, área con degradé, valor en el centro de la dona, Color by value, leyenda); **drill-down** (abre una tabla, guardable como vista); exportar PNG o SVG | **No se editan datos desde el gráfico**. Máximo **200 grupos y 50 subgrupos**. Los ejes no admiten rollups, botones, IDs, archivos ni fórmulas que devuelven listas. Free: **1 gráfico**; paid: ilimitados. En paid se puede sacar la marca "Made with Notion" |
| **Dashboard**                   | Business y Enterprise (marzo de 2026)                                                                                                    | Widgets, cada uno con una vista (tabla, tablero, calendario, gráfico, timeline) de una o varias bases; **hasta 4 widgets por fila y 12 en total**; ancho y alto ajustables; modos **Edit** y **View**; **filtros globales** ("Filter multiple sources") que solo afectan a los widgets que tienen esa propiedad                                                                                                                                 | Los filtros aplicados en modo View no se guardan salvo "Save for everybody" con permiso de edición. Cambiar la vista de un widget puede reflejarse en otros lugares donde se usa esa vista                                                                     |
| **Feed**                        | — (julio de 2025)                                                                                                                        | Páginas como tarjetas apiladas, tipo blog; comentar y reaccionar; ver quién vio tus posts; visibilidad de propiedades; admite color condicional                                                                                                                                                                                                                                                                                                 | Pocas opciones documentadas                                                                                                                                                                                                                                    |
| **Mapa**                        | Una propiedad lugar (se crea si falta)                                                                                                   | **Map by** (elegir qué propiedad lugar); clic en un pin abre la página; zoom y arrastre                                                                                                                                                                                                                                                                                                                                                         | Máximo **100 ítems a la vez**; filtro y orden por texto; no calcula distancias                                                                                                                                                                                 |
| **Formulario**                  | —                                                                                                                                        | Ver §9                                                                                                                                                                                                                                                                                                                                                                                                                                          | No se puede exportar la vista de formulario                                                                                                                                                                                                                    |
| **Custom view (Custom Blocks)** | Beta, diciembre de 2026                                                                                                                  | Vista de base, bloque o página construidos por un agente (Notion Agent o uno externo) con datos de Notion                                                                                                                                                                                                                                                                                                                                       | Recién lanzado, sin detalle documentado (release 2026-12-16)                                                                                                                                                                                                   |

- La **tabla simple** (simple table) es un bloque sin funciones de base: no tiene filtros, orden ni tipos de propiedad. Desde mayo de 2026 admite celdas combinadas.
- "Wikis" son bases especiales con vistas Home, All pages y Pages I own. Una base no se puede convertir en wiki.

### 6.3 Cálculos al pie de columna (tabla, tablero por columna, tabla lateral del timeline)

| Cálculo                                                                                                      | Aplica a                                                                       |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Count all, Count values, Count unique values, Count empty, Count not empty, Percent empty, Percent not empty | todas                                                                          |
| Earliest date, Latest date, Date range                                                                       | fechas (incluidas Created y Last edited time)                                  |
| Sum, Average, Median, Min, Max, Range                                                                        | número (y rollup numérico, con "More options")                                 |
| Checked / Unchecked / Percent checked / Percent unchecked                                                    | casilla **(sin confirmar en la ayuda; existe en el enum de rollup de la API)** |

- En el drill-down de un gráfico no hay cálculos.

---

## 7. Filtros, orden, agrupación y búsqueda

Fuentes: https://www.notion.com/help/views-filters-and-sorts · https://developers.notion.com/reference/post-database-query-filter · https://developers.notion.com/reference/filter-data-source-entries

### 7.1 Filtros

- **Simples**: uno o varios chips de filtro sobre propiedades. **Save for everyone** aplica el filtro para todos en la vista; si no lo guardás, el filtro es **solo para vos** (local).
- **Avanzados**: grupos con lógica **AND/OR**, anidables **hasta 3 niveles** en la UI. La API documenta "hasta dos niveles" de anidación de compuestos, que es la misma idea contada distinto. Un filtro simple se pasa a avanzado con `•••` → **Add to advanced filter**.
- Si hay sub-ítems, sus opciones de visibilidad cambian el resultado del filtro (§3.4). Desde noviembre de 2025 también se puede filtrar por sub-ítems.
- Condiciones por tipo (según la API, que refleja la UI):

| Tipo                                  | Condiciones                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Texto, título, URL, email, teléfono   | is, is not, contains, does not contain, starts with, ends with, is empty, is not empty                                                                                                                                                                                                                                                                      |
| Número                                | =, ≠, >, ≥, <, ≤, is empty, is not empty                                                                                                                                                                                                                                                                                                                    |
| Select                                | is, is not (una o varias opciones), is empty, is not empty                                                                                                                                                                                                                                                                                                  |
| Multi-select                          | contains, does not contain, is empty, is not empty                                                                                                                                                                                                                                                                                                          |
| Status                                | is, is not, por **grupo** (group is / group is not), is empty, is not empty                                                                                                                                                                                                                                                                                 |
| Fecha, Created time, Last edited time | is, is before, is after, is on or before, is on or after, **is between**, **is relative to today** (This/Past/Next + día, semana, mes o año), is empty, is not empty. La API admite valores relativos: today, tomorrow, yesterday, one week ago, one week from now, one month ago, one month from now, past/this/next week, past/next month, past/next year |
| Persona, Created by, Last edited by   | contains, does not contain (incluye **"Me"**, que se resuelve al usuario que mira), is empty, is not empty                                                                                                                                                                                                                                                  |
| Casilla                               | is checked / is not checked                                                                                                                                                                                                                                                                                                                                 |
| Archivos                              | is empty, is not empty                                                                                                                                                                                                                                                                                                                                      |
| Relación                              | contains, does not contain (página), is empty, is not empty                                                                                                                                                                                                                                                                                                 |
| Rollup                                | según el resultado: de lista con any, every o none más una condición; o de fecha; o numérico                                                                                                                                                                                                                                                                |
| Fórmula                               | según el tipo resultante: texto, número, casilla o fecha                                                                                                                                                                                                                                                                                                    |
| ID único                              | =, ≠, >, ≥, <, ≤                                                                                                                                                                                                                                                                                                                                            |
| Verificación                          | verified, expired, none                                                                                                                                                                                                                                                                                                                                     |
| Lugar                                 | texto contenido en el nombre o la dirección                                                                                                                                                                                                                                                                                                                 |

- Dashboards: **filtros globales** sobre varios widgets y fuentes (§6.2).
- Si una vista filtra, ordena o agrupa por una columna que el usuario no puede ver (property access), **la vista puede no abrirle**.

### 7.2 Ordenamientos

- Varios criterios, ascendentes o descendentes, cuyo orden de prioridad se cambia arrastrando. Igual que los filtros, Save for everyone o solo para vos.
- Lógica de orden: el texto, alfabético; el número, numérico; **select y multi-select siguen el orden de las opciones**, que se define arrastrándolas en la configuración de la propiedad. Lugar, alfabético. **Rollup, solo si es numérico.**
- Sin orden explícito, las filas se reordenan a mano arrastrando (`⋮⋮`).
- Ordenar o filtrar por título, texto, fórmula o rollup es lo más costoso.

### 7.3 Agrupación y subagrupación

- **Group** por una propiedad. Se pueden ocultar o mostrar grupos, ordenarlos a mano o por las opciones (alfabético, ascendente, etc.), **Hide empty groups** y **Remove grouping**. Funciona en tabla, tablero, lista, timeline y galería **(lista, timeline y galería, sin confirmar en la ayuda)**.
- **Sub-group**: un segundo nivel, por ejemplo estado × prioridad. Está documentado en el tablero y en View settings en general.
- Agrupación por fechas (por día, semana, mes) **(sin confirmar)**.

### 7.4 Búsqueda dentro de la vista

- Ícono 🔍. Disponible cuando la base tiene **al menos 3 páginas**. Busca en **títulos y propiedades** (no en el cuerpo de las páginas, según el texto oficial) y filtra mientras escribís.

---

## 8. Plantillas de base

Fuentes: https://www.notion.com/help/database-templates · release 2022-08-11 · https://www.notion.com/help/buttons

- Se crean desde la flecha junto a **New** → **+ New template**. Una barra arriba indica a qué base pertenece. El título de la plantilla es su nombre.
- La plantilla define **valores de propiedades** (por ejemplo prioridad P1 y PM asignado) y **contenido** (cualquier bloque: imágenes, embeds, subpáginas, bases).
- **No hay límite** de plantillas. **Son por base**: no se comparten entre bases.
- **Relaciones en plantillas**: si las completás, todas las páginas creadas quedan relacionadas con esas mismas páginas. La ayuda recomienda no completarlas.
- **Plantilla por defecto**: `•••` junto a la plantilla → **Set as default**. Se elige si aplica a **toda la base** o **solo a la vista actual**, así que cada vista puede tener su propia plantilla por defecto (release del 11/8/2022 y guías). Las plantillas son de la base; lo que puede ser por vista es la elección de la plantilla por defecto.
- **Plantillas recurrentes (Repeat)**: crean una copia automáticamente cada **día, semana, mes o año**, con un intervalo de N semanas, meses o años, fecha de inicio y hora.
  - Una página creada por una plantilla recurrente **no dispara automatizaciones**.
  - Anidamiento (una base con plantillas propias dentro de una plantilla recurrente): no dentro de plantillas **diarias**, solo semanales, mensuales o anuales, y **hasta 3 niveles**.
- Las menciones `@today` o `@persona` en plantillas pueden ser fijas o resolverse al momento de duplicar (FAQ de botones).
- En botones que crean páginas con plantilla, **los valores de la plantilla pisan los del botón**.
- Desde noviembre de 2025 la API puede crear páginas a partir de plantillas de base.

---

## 9. Formularios (Notion Forms)

Fuentes: https://www.notion.com/help/forms · releases 2024-10-24, 2025-03-26 y 2025-12-03

- Disponibles en **todos los planes**, con formularios ilimitados. Crear y personalizar formularios **solo se puede en desktop o web**; responder, también desde mobile.
- Un formulario **es una vista de una base**: cada pregunta es una propiedad. Se crea con `/form` (formulario nuevo con una base nueva y una propiedad **Respondent** creada automáticamente) o como vista **Form** de una base existente. Esto último requiere **Full access**; ahí se ofrece "Create {#} questions" y, para registrar al autor, conviene crear una propiedad Created by.
- **Sincronización de nombres**: por defecto, renombrar la pregunta renombra la propiedad y viceversa. Se desactiva con **Sync with property name**.
- Opciones por pregunta:
  - **Required** y **Description**;
  - en opción múltiple, mostrarla como lista o desplegable;
  - **Long answer** en texto;
  - **Question type** (equivale al tipo de propiedad);
  - **máximo de selecciones** en multi-select, relación y persona;
  - duplicar y borrar.
- **Tipos de pregunta**: texto (título o texto), opción múltiple (select o multi-select), fecha, persona, archivos y medios, número, casilla, email, URL y teléfono. Esta lista sale de guías de terceros. No hay preguntas nativas de firma ni de rating. Relación también aparece en la ayuda (máximo de selecciones). La pregunta de persona solo sirve si el formulario no es público **(sin confirmar)**.
- **Lógica condicional**: solo en **Business y Enterprise** (marzo de 2025) y solo en preguntas de **opción múltiple**: según la opción elegida, salta a una pregunta de seguimiento.
- **Pantalla de envío** (Form settings → Submit screen): color y texto del botón, título y cuerpo de la confirmación, y opción de recibir **por email una copia de cada respuesta**.
- Editar el formulario requiere Can edit o Full access.
- **Quién puede responder** (cambiarlo requiere Full access; copiar el link, View):
  - **Anyone at {workspace} with link**: miembros del workspace. Los invitados solo si tienen acceso a la base.
  - **Anyone on the web with link**: cualquiera, sin cuenta. **Siempre anónimo.**
  - **No access**: cierra el formulario.
- **Anonymous responses**: toggle. Si el formulario es interno y no anónimo, se configura **Access to submission**, lo que el que respondió puede hacer después con su respuesta: No access, Can view, Can comment, Can edit o Full access.
- Branding de Notion: se puede quitar en planes pagos, en formularios públicos.
- Enterprise puede **prohibir formularios públicos** (Disable publishing sites, forms, and public links). Al activarlo se dan de baja los que ya estaban publicados.
- **Dónde van las respuestas**: a la base, con una vista de tabla **Responses** creada por defecto. Verlas requiere Can view; editarlas, Can edit content. Se analizan con filtros, orden y gráficos.
- **Automatizaciones del formulario**: `•••` → Automations, con disparadores (respuesta nueva, pregunta respondida de cierta forma) y acciones (avisar al que respondió, Slack, etc.).
- Con volumen muy alto de respuestas el formulario puede cargar lento.
- Si duplicás un template con formulario, hay que crear uno nuevo; si no, las respuestas van al formulario original.
- **Notion Agent puede crear formularios** (diciembre de 2025).
- Límites de archivos en las preguntas de archivo: los generales de upload (5 MB en Free, 5 GB en pago). Hubo un límite viejo de 10 archivos y 100 MB **(sin confirmar)**.

---

## 10. Botones

Fuentes: https://www.notion.com/help/buttons · https://www.notion.com/help/database-buttons · https://www.notion.com/help/webhook-actions

### 10.1 Botón de página (bloque `/button`) vs botón de base (propiedad Button)

|                       | Botón de página                                         | Propiedad Button (base)                                   |
| --------------------- | ------------------------------------------------------- | --------------------------------------------------------- |
| Quién lo crea o edita | Full access o Can edit en la página                     | Full access o Can edit en la base                         |
| Quién lo clickea      | Full access o Can edit                                  | Full access, Can edit o **Can edit content**              |
| Contexto              | La página                                               | La fila: "Edit property" edita la página donde se clickeó |
| Disponibilidad        | Todos los planes; algunas acciones solo en planes pagos | ídem                                                      |

### 10.2 Acciones

| Acción                                                                         | Página | Base | Notas                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------ | ------ | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Insert blocks (arriba o abajo del botón, al principio o al final de la página) | ✔      | —    | No acepta fórmulas                                                                                                                                                                                                               |
| Edit property (de la página actual)                                            | —      | ✔    |                                                                                                                                                                                                                                  |
| Add page to (base) + propiedades                                               | ✔      | ✔    | Quien clickea debe ser editor de la base destino                                                                                                                                                                                 |
| Edit pages in (base)                                                           | ✔      | ✔    |                                                                                                                                                                                                                                  |
| Send notification to                                                           | ✔      | ✔    | Hasta **20 personas** o las de una propiedad persona; con mensaje                                                                                                                                                                |
| Send mail to (Gmail)                                                           | ✔      | ✔    | **Plan pago**. Solo quien vinculó Gmail puede editar la acción. Demora hasta 2 minutos. Aplican los límites de Gmail. Destinatarios externos permitidos. Campos To, CC/BCC, Subject, Message, display name y reply-to, con @ y ∑ |
| Send webhook                                                                   | ✔      | ✔    | **Plan pago** (§11.3)                                                                                                                                                                                                            |
| Show confirmation                                                              | ✔      | ✔    | Diálogo de confirmación                                                                                                                                                                                                          |
| Open page or URL                                                               | ✔      | ✔    | Página existente o creada por el botón; no acepta fórmulas                                                                                                                                                                       |
| Send Slack notification to                                                     | ✔      | ✔    | **Plus, Business y Enterprise**; no acepta fórmulas                                                                                                                                                                              |
| Define variables                                                               | ✔      | ✔    | Variables con menciones y fórmulas, reutilizables en las acciones siguientes                                                                                                                                                     |

- Las menciones (@ fecha, persona, página, grupo) y las fórmulas (∑) se usan en las acciones, **no en los disparadores**.
- Variables de contexto: "Whoever clicked" o "Page creator".
- Para editar páginas, las páginas destino no deben estar en Private ni en Shared.
- **Un botón que crea una página sí puede disparar una automatización de base**; una automatización no dispara otra (§11).
- Errores: no deja guardar una configuración inválida. Si algo que funcionaba falla (base o propiedad borrada, conexión de Gmail o Slack caída), queda marcado para corregir.

---

## 11. Automatizaciones de base de datos

Fuentes: https://www.notion.com/help/database-automations · https://www.notion.com/help/webhook-actions · releases 2023-09-22, 2024-10-24 y 2024-12-05

### 11.1 Quién y en qué plan

- **Planes pagos**, en todas las plataformas. Crean, editan y borran los **miembros con Full access** a la base. Los **invitados no pueden**, ni siquiera con Full access.
- **Free**: no puede crear automatizaciones (tampoco de Slack). Puede prender o apagar las que vienen en plantillas, pero no cambiar sus acciones. En Free **no corren** Slack, Send mail ni Send webhook.
- Se crean con **⚡ → New automation**. Pueden aplicarse a **toda la base o a una vista**: si cambian los filtros de la vista, cambia el conjunto de páginas alcanzadas.

### 11.2 Disparadores

- **Page added**.
- **Property edited** (una propiedad) o **Any property edited**. En nombre, persona, número, texto, select y relación se elige qué tipo de edición dispara: "is set to", "contains", "starts with", etc.
- **Every…**: programado (diario, semanal, mensual), con hora, fechas de inicio y fin y zona horaria. **Funciona con todas las acciones salvo Edit property** y **no se combina** con otros disparadores.
- Varios disparadores con **any** o **all**. Con all y varios "is edited", las ediciones deben ocurrir dentro de unos **3 segundos**.
- Se pueden agregar **condiciones** al disparador.
- Las ediciones se agrupan en una **ventana de 3 segundos** antes de evaluar: si cambiás algo y lo revertís dentro de esa ventana, puede no dispararse.
- **No se disparan por otras automatizaciones**, ni por plantillas recurrentes ni por páginas creadas por automatizaciones. **Sí** por acciones de botones.
- No actúan sobre páginas con acceso restringido. Si la base está bloqueada pueden no dispararse. La página tiene que seguir cumpliendo el filtro de la vista en el momento del disparo.

### 11.3 Acciones

| Acción                      | Notas                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Edit property               | Sobre la página que disparó. En multi-select, persona y relación **agrega o quita valores** sin reemplazar todo |
| Add page to…                | Crea una página en otra base con propiedades                                                                    |
| Edit pages in…              | Edita páginas de una base (o de una variable, por ejemplo los sub-ítems de la página que disparó)               |
| Archive pages…              | **Business y Enterprise**                                                                                       |
| Send notification to…       | Hasta 20 personas o una propiedad persona                                                                       |
| Send mail…                  | Desde Gmail (§10.2)                                                                                             |
| Send webhook                | POST HTTP                                                                                                       |
| Send Slack notification to… | **Una por automatización**                                                                                      |
| Define variables            | Menciones y fórmulas; por ejemplo `Trigger page.Sub-item` para marcar los hijos como completos                  |

- Mentions y fórmulas en las acciones (no en los disparadores). Ejemplos: poner la fecha en el nombre o calcular cuánto tardó un ticket.
- **Webhooks**:
  - planes pagos;
  - **máximo 5 por automatización**;
  - **solo POST**;
  - **sin autenticación** (se pueden agregar **headers personalizados**);
  - envían solo **propiedades** de la página, no su contenido, y en automatizaciones se elige cuáles. Las propiedades de botón no se pueden elegir;
  - no hay vista previa del payload;
  - Enterprise puede desactivarlos para todo el workspace.
  - Si un webhook falla, la automatización **se pausa** y hay que reactivarla a mano.
- **Errores**: no deja guardar si la configuración es inválida. Una automatización que fallaba se **pausa**, con notificación solo para algunos errores (base o propiedad faltante, Gmail o Slack inválidos); no avisa por errores de fórmula o webhook. Se reactiva con el toggle **Active**.
- Gestión: editar, duplicar, borrar y pausar (Active). Editar una acción de Slack requiere acceso a esa conexión de Slack.
- Límite de automatizaciones por base o de ejecuciones por mes **(sin confirmar, no documentado)**.

---

## 12. Plantillas recurrentes y por defecto (resumen operativo)

Ver §8. Resumen:

- La plantilla por defecto se elige **por base o por vista**.
- Repeat: diario, semanal, mensual o anual, con intervalo, inicio y hora.
- Las páginas recurrentes **no disparan automatizaciones**.

---

## 13. Permisos

Fuentes: https://www.notion.com/help/sharing-and-permissions · https://www.notion.com/help/intro-to-databases · https://www.notion.com/help/database-property-access · releases 2025-09-18, 2026-03-05 y 2026-12-01

### 13.1 Niveles de acceso aplicables a una base

| Nivel                                                            | Qué permite                                                                                                                                                                                                                   |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full access                                                      | Todo, incluido compartir                                                                                                                                                                                                      |
| Can edit                                                         | Editar todo (estructura incluida), sin compartir                                                                                                                                                                              |
| **Can edit content** (solo en bases)                             | Crear, editar y borrar páginas y editar valores. **No** puede agregar ni cambiar propiedades o vistas, cambiar filtros u orden, ni bloquear o desbloquear la base. **Sí** puede crear bases enlazadas y configurar vistas ahí |
| Can comment                                                      | Comentar                                                                                                                                                                                                                      |
| Can view                                                         | Leer                                                                                                                                                                                                                          |
| **Can also create pages** (Business y Enterprise, marzo de 2026) | Se suma a Can comment, Can view o No access. Da **Can comment and create**, **Can view and create** o **Can only create** (crea páginas pero no ve las existentes salvo que tenga acceso a ellas)                             |

- Notion aplica **siempre el acceso más amplio** que tenga una persona, venga de donde venga.
- Las subpáginas heredan permisos. Se pueden "desvincular" de la herencia del padre.

### 13.2 Bloqueos

- **Lock database**: en full page, `•••` → Lock database. Impide cambiar propiedades, opciones de valores y vistas; los datos se siguen editando.
- **Lock views**: igual, como resguardo. Cualquiera con edición lo desactiva.

### 13.3 Permisos por página según una propiedad persona ("Database page-level access", "row permissions")

- **Business y Enterprise**. Lanzado con Notion 3.0 (septiembre de 2025).
- Requisito: la base tiene al menos una propiedad **Persona** o **Created by**. Se configura **en la base original**, no en una vista enlazada: Share → **Page-level access** → Add a new rule → propiedad → nivel de acceso.
- Se aplica en todas las vistas, también en las enlazadas. **Con varias fuentes de datos, cada fuente tiene sus reglas.**
- Comportamiento:
  - Si la persona **ya tiene acceso** a la base (por ejemplo Can comment), la regla **amplía** su acceso en sus filas (por ejemplo a Can edit).
  - Si **no tiene acceso** a la base, al abrirla ve un error. Llega a su fila por la notificación de asignación o por una **vista enlazada** en una página compartida con ella. No puede crear páginas salvo que tenga **Can only create** o use un formulario.
- Por defecto se notifica a las personas mencionadas en esas propiedades; a los grupos no.
- La regla se borra desde el desplegable de la regla → Delete permission rule.

### 13.4 Permisos por columna ("Property access", diciembre de 2026)

- **Business y Enterprise**. Se configura con **Full access** a la base, en **tabla**, en web o desktop (no desde el teléfono, aunque las reglas también rigen en mobile), y en la base original.
- **Hasta 20 propiedades con reglas** por base.
- Niveles: **Inherit from database**, **Can edit property & values**, **Can edit values only**, **Can view property only** (ve la columna pero no los valores), **Can view property & values** y **No access** (columna oculta).
- Excepciones por persona, grupo, **propiedad persona** (por ejemplo, el dueño del proyecto edita el costo solo de sus filas) o **agente**. Hay una **Preview** para ver el resultado para una persona puntual.
- Si alguien entra en varias excepciones, gana **la menos restrictiva**. **Full access siempre ve todo.** Una regla de columna **nunca da acceso a una página** que la persona no podía abrir.
- No se pueden restringir: título, ID, Created by y time, Last edited by y time, algunas propiedades sincronizadas, y las relaciones de sub-ítem o padre. No funciona en wikis.
- Efectos colaterales:
  - las vistas que filtran, ordenan o agrupan por una columna oculta **pueden no abrir**;
  - botones, automatizaciones, fórmulas o rollups pueden fallar para quien no ve la columna;
  - la IA "no ve" la columna y puede decir que no existe;
  - restaurar una versión anterior **conserva las reglas actuales**;
  - la primera regla de una columna puede tardar minutos en guardarse, porque Notion mueve los datos de la columna;
  - muchas reglas hacen más lenta la base.

### 13.5 Otros permisos ligados a bases

- Configuración de la base: Can edit o más. Formato condicional: Can edit content o más.
- Formularios: Full access para crearlos en una base existente y para cambiar quién responde; Can edit para editarlos.
- Automatizaciones: miembros con Full access (nunca invitados).
- Botones de base: crear y editar con Can edit o más; clickear con Can edit content o más.
- Layouts: Can edit o más.
- Dashboards: los editores cambian el layout; con solo lectura se usan en modo View.
- Exportar como invitado requiere Full access.

---

## 14. Importar y exportar

Fuentes: https://www.notion.com/help/import-data-into-notion · https://www.notion.com/help/export-your-content · https://www.notion.com/help/relations-and-rollups · release 2025-07-10

### 14.1 Importar

- **CSV**: Settings → Import → CSV, `/csv`, o desde una base full page `•••` → **Merge with CSV**. Se elige base nueva o existente, ubicación y **mapeo de cada columna a una propiedad**, eligiendo el tipo de propiedad por columna (julio de 2025).
  - Filas → páginas; columnas → propiedades.
  - **No crea rollups, fórmulas ni relaciones nuevas.** Al importar a una base existente se puede mapear una columna a una relación que ya exista.
  - **Solo agrega filas, nunca actualiza** las existentes, así que hay que cuidar los duplicados.
  - Límite: **5 MB por archivo en Free y 50 MB en planes pagos**.
  - La primera fila tiene que ser el encabezado y el archivo tiene que estar en UTF-8. Las fechas se leen como MM/DD/YYYY. Las columnas con datos mixtos se importan como texto. Valores con comas mapeados a select fallan (mejor como texto). Montos con $, % o negativos pueden fallar (mejor como texto). El título no admite formato.
  - Al hacer merge, los encabezados tienen que coincidir exactamente con los nombres de las propiedades.
  - CSV y ZIP no admiten importar varios archivos juntos.
- **Excel**: no se importa directo como archivo suelto: hay que **exportarlo a CSV** (la ayuda recomienda partir las planillas grandes). **Dentro de un ZIP** sí se aceptan XLSX, XLS, TSV/DSV y ODS, que se importan **como bases**.
- **ZIP**: hasta **5 GB**. Con más de 10.000 archivos probablemente falle. Los ocultos (.DS_Store) pueden romper la importación.
- Markdown y HTML se importan como páginas (5 MB en Free, 50 MB en pago, y un límite de unas 120 importaciones cada 12 horas).
- Importadores de apps que generan bases:
  - Trello: tableros → base, tarjetas → ítems, listas → grupos. Hasta unas 5.000 tarjetas por tablero y 10 tableros por vez.
  - Asana, Monday.com, Evernote (hasta unas 5.000 notas), Confluence, entre otros.
- **Notion Agent** puede convertir un CSV en base y analizarlo (noviembre de 2025).
- Los archivos importados cuentan para el almacenamiento del workspace.
- **Synced databases**: sincronización **unidireccional** desde GitHub, Jira y Salesforce, reconstruidas en diciembre de 2026 con estado de salud de la sincronización. Las legacy (Jira, GitHub, Asana, GitLab) dejan de actualizarse el 30/10/2026. Se pueden agregar propiedades propias, vistas y automatizaciones. Si una propiedad nativa tiene el mismo nombre que una del origen, no se sincroniza. Si un ítem se borra en el origen, se borra la fila. Fuente: https://www.notion.com/help/synced-databases y release 2026-12-01.

### 14.2 Exportar

- **Markdown & CSV**: una base full page sale como **CSV** y cada subpágina como un **.md**. Los callouts salen como HTML.
  - Al exportar una base se elige entre **la vista actual o la vista por defecto**. **No se exportan todas las vistas.**
  - Las relaciones salen como **URLs en texto plano**, y no se pueden reconstruir reimportando.
- **HTML** (con comentarios de página y de bloque) y **PDF**. En PDF, con Business y Enterprise se pueden incluir subpáginas en un ZIP. Si el PDF falla, exporta HTML.
- **La vista de formulario no se exporta**: hay que exportar las respuestas desde la tabla.
- Exportar el workspace entero: HTML, Markdown o CSV más archivos. El link vence a los 7 días y la exportación puede tardar hasta 30 horas. No se puede reconstruir el workspace reimportando.
- Enterprise puede desactivar la exportación a nivel workspace o teamspace.
- No se puede imprimir una base full page directamente: hay que pasarla a PDF.
- En Windows pueden fallar los paths largos (más de 260 caracteres). Se resuelve con la opción "Create folders for subpages" desactivada o con 7-Zip.

---

## 15. IA y agentes sobre bases (contexto 2025-2026)

- **Crear bases con IA**: desde `/database` → "Describe what you want to build" o desde el chat. La IA crea y edita bases, agrega páginas y crea formularios, gráficos y plantillas de página, pero **no automatizaciones**. Fuente: https://www.notion.com/help/autofill. La página create-a-database todavía dice que la IA "no puede editar bases existentes ni crear formularios o gráficos": la ayuda está desactualizada en un lado o en el otro.
- **Autofill**: Basic y Custom Agent (§2.1).
- **Research mode**: preguntas complejas sobre una base, mirando también el contenido de las páginas (julio de 2025).
- **Historial de versiones** de bases con cambios detallados y atribución a personas o agentes (diciembre de 2026).
- **Custom Blocks** (beta, diciembre de 2026): vistas de base personalizadas construidas por agentes.

---

## 16. Línea de tiempo de cambios relevantes (changelog)

| Fecha      | Cambio                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| 2020-11    | Timeline (2.10)                                                                                                    |
| 2021-10    | Grupos y subgrupos de base (2.13)                                                                                  |
| 2022-02    | Nuevos permisos de base (Can edit content)                                                                         |
| 2022-06    | Synced databases y propiedad status (2.17)                                                                         |
| 2022-08    | Barras de progreso; plantilla por defecto por vista                                                                |
| 2022-11    | Tareas recurrentes (plantillas que se repiten)                                                                     |
| 2022-12    | Sub-tareas y dependencias (2.19)                                                                                   |
| 2023-03    | Botones (2.22)                                                                                                     |
| 2023-05    | Gestión de proyectos (2.30): bases de tareas, sprints, ID (sin confirmar el detalle)                               |
| 2023-08/09 | Formulas 2.0 (sin confirmar la fecha exacta) y automatizaciones de base (2.33)                                     |
| 2024-08    | Charts (2.44)                                                                                                      |
| 2024-10    | Forms, layouts, automatizaciones con Gmail y con fórmulas (2.46)                                                   |
| 2024-12    | Webhooks en automatizaciones, notificaciones desde botones (2.47)                                                  |
| 2025-03    | Lógica condicional en formularios, páginas verificadas, layout con pestañas de bases (2.49)                        |
| 2025-07    | Rediseño de bases, vista Feed, tipo de propiedad elegible al importar CSV (2.52)                                   |
| 2025-09    | Varias fuentes de datos por base (API 2025-09-03); permisos por fila (3.0)                                         |
| 2025-11    | Vista de mapa y propiedad lugar; color condicional con fórmulas, relaciones y rollups; filtros con sub-ítems (3.1) |
| 2025-12    | El Agent arma formularios                                                                                          |
| 2026-03    | Dashboards (Business y Enterprise); permiso "can create pages"                                                     |
| 2026-04    | Pestañas de vista personalizables; Autofill con Custom Agents; formato numérico en rollups                         |
| 2026-12    | Permisos por columna; synced databases reconstruidas; historial de versiones de bases; Custom Blocks (beta)        |

---

## Fuentes

**Centro de ayuda (notion.com/help)**

- https://www.notion.com/help/intro-to-databases
- https://www.notion.com/help/create-a-database
- https://www.notion.com/help/database-properties
- https://www.notion.com/help/data-sources-and-linked-databases
- https://www.notion.com/help/customize-your-database
- https://www.notion.com/help/relations-and-rollups
- https://www.notion.com/help/tasks-and-dependencies
- https://www.notion.com/help/sprints
- https://www.notion.com/help/formulas
- https://www.notion.com/help/formula-syntax
- https://www.notion.com/help/guides/new-formulas-whats-changed
- https://www.notion.com/help/views-filters-and-sorts
- https://www.notion.com/help/tables
- https://www.notion.com/help/boards
- https://www.notion.com/help/lists
- https://www.notion.com/help/galleries
- https://www.notion.com/help/calendars
- https://www.notion.com/help/timelines
- https://www.notion.com/help/charts
- https://www.notion.com/help/dashboards
- https://www.notion.com/help/feeds
- https://www.notion.com/help/maps
- https://www.notion.com/help/forms
- https://www.notion.com/help/layouts
- https://www.notion.com/help/database-templates
- https://www.notion.com/help/buttons
- https://www.notion.com/help/database-buttons
- https://www.notion.com/help/database-automations
- https://www.notion.com/help/webhook-actions
- https://www.notion.com/help/sharing-and-permissions
- https://www.notion.com/help/database-property-access
- https://www.notion.com/help/wikis-and-verified-pages
- https://www.notion.com/help/reminders
- https://www.notion.com/help/autofill
- https://www.notion.com/help/synced-databases
- https://www.notion.com/help/optimize-database-load-times-and-performance
- https://www.notion.com/help/import-data-into-notion
- https://www.notion.com/help/export-your-content
- https://www.notion.com/help/images-files-and-media
- https://www.notion.com/help/file-storage-limits-in-notion
- https://www.notion.com/help/guides/status-property-gives-clarity-on-tasks

**Changelog (notion.com/releases)**

- https://www.notion.com/releases (índice y RSS)
- https://www.notion.com/releases/2026-12-16 · /2026-12-01 · /2026-04-27 · /2026-04-14 · /2026-04-10 · /2026-03-26 · /2026-03-10 · /2026-03-05 · /2025-11-17 · /2025-09-18 · /2025-07-10 · /2025-03-26 · /2024-12-05 · /2024-10-24 · /2022-08-11

**API (developers.notion.com)**

- https://developers.notion.com/reference/property-object
- https://developers.notion.com/reference/post-database-query-filter
- https://developers.notion.com/reference/filter-data-source-entries
- https://developers.notion.com/docs/upgrade-guide-2025-09-03
- https://developers.notion.com/guides/get-started/upgrade-faqs-2025-09-03

**Terceros (solo donde la ayuda oficial no alcanza; marcados en el texto)**

- https://x.com/NotionHQ/status/1957521274080555137 (grupos de status)
- Guías de Show as Bar/Ring: https://kristalamen.medium.com/native-progress-bars-in-notion-use-cases-and-limitations-e71368906a31 · https://www.notion4teachers.com/blog/how-to-make-a-progress-bar-in-notion
- ID único: https://notionthings.com/2023/05/19/notion-native-unique-task-ids/
- Plantilla por defecto por vista: https://www.landmarklabs.co/notion-tutorials/database-default-values
- Tipos de pregunta de formularios: https://templatesfornotion.com/blog/create-form-in-notion · https://ndbforms.com/blog/notion-form-signature/
- Property access: https://matthiasfrank.de/en/notion-property-access/
