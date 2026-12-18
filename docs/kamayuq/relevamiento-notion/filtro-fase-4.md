# Filtro para la fase 4: qué tomar de Notion primero

Fecha: 2026-12-17

Este documento cruza el [relevamiento de Notion](README.md) con lo que Kamayuq ya tiene, revisado en el código el 2026-12-17. De cada sección separa lo básico que hace falta hoy y lo que menos complejidad trae. Con eso se arma el primer tramo de la fase 4. Es una propuesta: las decisiones las toma el producto.

## Criterios

**Necesidad hoy**, pensando en el uso de la Red (notas, actas, tareas, proyectos, contactos):

- **Básica:** se usa todos los días en Notion y su falta se nota.
- **Deseable:** mejora el uso, pero se puede trabajar sin ella.
- **Baja:** sirve para casos puntuales o para equipos grandes.

**Complejidad**, para una persona trabajando sobre el código actual:

- **Baja:** algo que ya existe y hay que mostrar o completar, o un tipo de columna sencillo. Días.
- **Media:** una pieza nueva con lógica propia, como una vista, un tipo con configuración o un importador. Una a dos semanas.
- **Alta:** un motor nuevo o algo que toca el servidor y el modelo de datos, como relaciones, fórmulas o permisos. Varias semanas.

**Propuesta:**

| Tramo       | Qué entra                                                   |
| ----------- | ----------------------------------------------------------- |
| **4.1**     | Básica o deseable, con complejidad baja. Es lo próximo.     |
| **4.2**     | El núcleo que acerca las bases a Notion. Complejidad media. |
| **4.3**     | Lo de complejidad alta.                                     |
| **Después** | Fuera de la fase 4.                                         |
| **No**      | No se replica.                                              |

## Lo que Kamayuq ya tiene y Notion también

Para no planificar lo que ya existe, esto es lo que ya funciona:

- **Editor:**
  - Texto, H1 a H6, listas, tareas, cita, divisor, destacado, código y ecuaciones (en bloque y en línea).
  - Tabla simple, imagen, archivo, PDF, marcador web y embeds (YouTube, Figma, GitHub, Loom y un iframe genérico).
  - Menciones de página y de persona, y encabezados desplegables.
  - Mermaid como vista previa del código.
  - Documento incrustado.
  - Comentarios sobre una selección, historial de versiones (en la nube), papelera, duplicar página.
  - Icono de página, ancho completo por página, propiedades de página y backlinks.
  - Plantillas de página.
- **Organización:**
  - Varios espacios por cuenta.
  - Carpetas, colecciones con reglas y etiquetas.
  - Peek centrado y vista dividida.
  - Roles de espacio y de documento, link público, invitaciones y solicitudes de acceso.
  - Búsqueda por título y contenido y notificaciones.
  - Importar desde Notion, Markdown, HTML, Obsidian, Bear, OneNote y Word.
  - Exportar a PDF, HTML, PNG y Markdown.
  - Funciona sin conexión (local-first).
- **Bases de datos:**
  - Columnas de texto, número (con formatos y monedas), selección, selección múltiple, fecha, casilla, progreso, URL, fecha de creación, **persona, archivo y creado por**.
  - Vistas tabla, tablero y calendario.
  - Ordenar por varios criterios, filtros con grupos Y/O, agrupar, cálculos al pie de columna, buscar en la vista y ocultar propiedades.
- **IA:**
  - Chasqui puede leer y escribir páginas y bases.
  - Cada persona puede cargar su propia clave de API (Configuración → Mis claves de IA), algo que Notion solo ofrece en Enterprise y en prueba.

Corrección al [plan anterior](../plan-fase-4-notion.md): las columnas persona, archivo y creado por ya existen (las agrega el frontend), así que salen de la lista de faltantes. La columna imagen existe pero está oculta. El bloque que junta las tareas de todo el espacio existe, pero está apagado por una bandera que no se puede activar.

## Editor y bloques

| Función de Notion                                     | En Kamayuq                                                                          | Necesidad | Complejidad | Propuesta |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- | --------- | ----------- | --------- |
| Lista desplegable (toggle)                            | El modelo la soporta, pero no se puede crear: no está en el menú `/` ni tiene atajo | Básica    | Baja        | **4.1**   |
| Portada de página                                     | Se muestra si existe, pero no hay forma de ponerla ni moverla                       | Deseable  | Baja        | **4.1**   |
| Video y audio desde el menú `/`                       | Se ven como adjunto embebido, pero no hay opción en el menú                         | Deseable  | Baja        | **4.1**   |
| Índice como bloque                                    | Solo como panel lateral                                                             | Deseable  | Baja        | **4.1**   |
| Atajos de Markdown que faltan (destacado)             | Faltan algunos                                                                      | Deseable  | Baja        | **4.1**   |
| Bloquear página (solo lectura manual)                 | No existe                                                                           | Deseable  | Baja        | 4.2       |
| Columnas (2 a 5) en modo página                       | No existe                                                                           | Deseable  | Alta        | 4.3       |
| Selector de emoji con `:` en el texto                 | Solo el emoji del sistema                                                           | Baja      | Media       | Después   |
| Fecha como objeto y recordatorios                     | La fecha se inserta como texto; no hay recordatorios                                | Deseable  | Media       | Después   |
| Comentario de página (no sobre una selección)         | Solo sobre una selección                                                            | Deseable  | Media       | Después   |
| Bloque sincronizado de fragmentos                     | Solo el documento entero incrustado                                                 | Baja      | Alta        | Después   |
| Sugerencias de edición                                | No existe                                                                           | Baja      | Alta        | Después   |
| Botón, pestañas, migas de pan, bloque HTML en el menú | No existen o no están en el menú                                                    | Baja      | Media       | Después   |

## Organización y colaboración

| Función de Notion                                                                   | En Kamayuq                                                                                | Necesidad                              | Complejidad | Propuesta   |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------- | ----------- | ----------- |
| Importar CSV a una base                                                             | No existe                                                                                 | Básica (para migrar planillas y bases) | Media       | **4.2**     |
| Importar de Notion con más tipos de columna (estado, persona, URL, fecha con rango) | Mapea solo título, texto, selección, número, casilla y fecha                              | Básica (para migrar de Notion)         | Media       | **4.2**     |
| Vista lateral (side peek)                                                           | Solo peek centrado                                                                        | Deseable                               | Media       | 4.2         |
| Jerarquía real de páginas (padre e hijas)                                           | Las "subpáginas" salen de los enlaces                                                     | Deseable                               | Alta        | Después     |
| Teamspaces                                                                          | No existen (hay un borrador: [plan-multi-organizacion.md](../plan-multi-organizacion.md)) | Baja hoy                               | Alta        | Después     |
| Filtros en el buscador ⌘K                                                           | Los filtros están solo en "Todos los documentos"                                          | Deseable                               | Media       | Después     |
| Publicar como sitio web (dominio, SEO)                                              | Hay link público, no sitios                                                               | Baja                                   | Alta        | No          |
| Permisos por página e invitados a una sola página                                   | Ya hay roles por documento                                                                | —                                      | —           | Ya cubierto |

## Bases de datos

Es la sección central de la fase 4.

| Función de Notion                                                  | En Kamayuq                                                        | Necesidad                              | Complejidad                 | Propuesta      |
| ------------------------------------------------------------------ | ----------------------------------------------------------------- | -------------------------------------- | --------------------------- | -------------- |
| Columna **Estado** (por hacer, en curso, completado)               | Se usa una selección común                                        | Básica                                 | Baja                        | **4.1**        |
| Columnas **email** y **teléfono**                                  | No existen                                                        | Básica                                 | Baja                        | **4.1**        |
| Columnas **última edición** y **última edición por**               | No existen (sí las de creación)                                   | Deseable                               | Baja                        | **4.1**        |
| Columna **ID único** (con prefijo)                                 | No existe                                                         | Deseable                               | Baja                        | **4.1**        |
| Monedas: **peso argentino** y otras                                | Solo JPY, CNY, INR, USD, EUR y GBP                                | Básica                                 | Baja                        | **4.1**        |
| **Ajustar texto** en las celdas                                    | La fila corta el texto en una línea                               | Básica                                 | Baja                        | **4.1**        |
| **Filtros de fecha relativos** (esta semana, últimos N días)       | Solo antes y después; los relativos ya existen en las colecciones | Deseable                               | Baja                        | **4.1**        |
| **Fecha con hora y rango**                                         | Solo un día, sin hora                                             | Básica                                 | Media                       | **4.2**        |
| **Vista lista**                                                    | No existe                                                         | Deseable                               | Media                       | **4.2**        |
| **Vista galería** (tarjetas con portada)                           | No existe; la portada de tarjeta está a medio hacer               | Deseable                               | Media                       | **4.2**        |
| **Cada fila como página** (escribir adentro sin crear otra página) | Hoy hay que crear una página enlazada                             | Básica                                 | Media                       | **4.2**        |
| **Base como página completa**                                      | Solo existe la base integrada                                     | Deseable                               | Media                       | **4.2**        |
| **Relaciones** entre bases y **rollups**                           | No existen                                                        | Básica (proyectos y tareas, contactos) | Alta                        | **4.3**        |
| **Vistas vinculadas** (la misma base en otra página)               | No existen                                                        | Deseable                               | Alta                        | **4.3**        |
| **Fórmulas**                                                       | No existen                                                        | Deseable                               | Alta                        | 4.3            |
| Vista **línea de tiempo**                                          | No existe                                                         | Deseable                               | Media                       | Después        |
| Colores condicionales, congelar columna, subagrupar                | No existen                                                        | Baja                                   | Media                       | Después        |
| Plantillas de fila y botones                                       | No existen                                                        | Deseable                               | Media                       | Después        |
| Formularios que cargan filas                                       | No existen                                                        | Deseable                               | Media                       | Después        |
| Automatizaciones                                                   | No existen                                                        | Baja                                   | Alta                        | Después        |
| Gráficos, mapa, feed, paneles de control                           | No existen                                                        | Baja                                   | Media/alta                  | Después        |
| Editar bases en el celular                                         | Apagado por una bandera                                           | Deseable                               | Media                       | Después        |
| Bloque "todas las tareas del espacio"                              | Existe, pero apagado por una bandera                              | Deseable                               | Baja de activar, sin probar | Evaluar en 4.1 |

## Interfaz y estética

| Función de Notion                                                             | En Kamayuq                                             | Necesidad | Complejidad | Propuesta                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------ | --------- | ----------- | ---------------------------------------- |
| Textos de ayuda de la página en español ("Escribe '/' para comandos", título) | Fijos en inglés, sin traducción                        | Básica    | Baja        | **4.1**                                  |
| Colores marrón y rosa en texto, fondos y etiquetas                            | Hay 8 o 9 colores, distintos de los 10 de Notion       | Baja      | Baja        | Después                                  |
| Página nueva con sugerencias (plantilla, base de datos, IA)                   | Hay una barra de inicio con IA, plantilla y sin bordes | Deseable  | Baja        | Se trabaja con el issue #83 (primer uso) |
| Estética general (grises cálidos, tipografía del sistema, 16px)               | Ya aplicada en `kamayuq.css`                           | —         | —           | Ya cubierto                              |

## Planes, IA y API

- **Planes:** Notion limita casi todo por plan. Kamayuq no tiene planes ni topes de bloques, así que no hay nada que replicar.
- **IA:** la clave propia por persona ya existe. Lo pendiente es lo del issue #83: ofrecerla también a quien usa Kamayuq sin iniciar sesión. Ese caso queda fuera de la fase 4.
- **API pública y webhooks:** Kamayuq hereda la API GraphQL de AFFiNE, que no es una API documentada para terceros. Va **Después**.

## Resumen: el tramo 4.1

Son 15 piezas, todas de complejidad baja. Las 14 de código tienen su issue (#85 a #98, etiqueta `fase-4-notion`) y se pueden probar de a una en staging:

| #   | Pieza                                                                                                    | Sección       |
| --- | -------------------------------------------------------------------------------------------------------- | ------------- |
| 1   | Textos de ayuda de la página en español                                                                  | Interfaz      |
| 2   | Lista desplegable desde el menú `/` y con atajo                                                          | Editor        |
| 3   | Columna Estado                                                                                           | Bases         |
| 4   | Columnas email y teléfono                                                                                | Bases         |
| 5   | Monedas, empezando por el peso argentino                                                                 | Bases         |
| 6   | Ajustar texto en las celdas                                                                              | Bases         |
| 7   | Columnas última edición y última edición por                                                             | Bases         |
| 8   | Columna ID único                                                                                         | Bases         |
| 9   | Filtros de fecha relativos en las bases                                                                  | Bases         |
| 10  | Portada de página                                                                                        | Editor        |
| 11  | Video y audio desde el menú `/`                                                                          | Editor        |
| 12  | Índice como bloque                                                                                       | Editor        |
| 13  | Atajo de Markdown para el destacado                                                                      | Editor        |
| 14  | Evaluar el bloque "todas las tareas del espacio"                                                         | Bases         |
| 15  | Corregir el plan anterior con este inventario (hecho: [plan-fase-4-notion.md](../plan-fase-4-notion.md)) | Documentación |

## Resultado del tramo 4.1

| #   | Issue | Resultado                                                                                                                                                                 |
| --- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | #85   | Hecho. Título, párrafos y encabezados muestran la ayuda en el idioma de la app.                                                                                           |
| 2   | #86   | Hecho. "Toggle List" en el menú `/` y atajo `>>` + espacio (`>` + espacio sigue siendo cita). Los desplegables importados de Notion quedan como desplegables.             |
| 3   | #87   | Hecho. Columna "Status" con Sin empezar, En curso y Listo. El tablero, cuando crea su columna de agrupación, también usa estas opciones.                                  |
| 4   | #88   | Hecho. Columnas "Email" y "Phone" con enlaces `mailto:` y `tel:` cuando el valor es válido.                                                                               |
| 5   | #89   | Hecho. Peso argentino primero, y además real, pesos chileno, uruguayo, mexicano y colombiano, y sol peruano.                                                              |
| 6   | #90   | Hecho. "Wrap Text" en el menú de cada columna de la tabla. Se guarda por vista.                                                                                           |
| 7   | #91   | Hecho. Columnas "Last Edited Time" y "Last Edited By". Editar una celda ahora actualiza la última edición de su fila.                                                     |
| 8   | #92   | Hecho. Columna "Unique ID": numera las filas en orden, las nuevas reciben el siguiente número y los números de filas borradas no se reusan. Sin prefijo por ahora.        |
| 9   | #93   | Hecho. Filtros de fecha "Is", "On or before", "On or after", "Today", "Yesterday", "Tomorrow", "This week", "This month", "Past 7 days" y "Next 7 days".                  |
| 10  | #94   | Hecho. "Agregar portada" sobre el título: degradados con la paleta de Kamayuq o una imagen subida. Se guarda en las propiedades del documento.                            |
| 11  | #95   | Hecho. "Video" y "Audio" en el menú `/`: suben el archivo y lo muestran con reproductor.                                                                                  |
| 12  | #96   | **Pasa a 4.2.** Hace falta un tipo de bloque nuevo, y las versiones que no lo conocen (como la de escritorio ya instalada) fallan al abrir una página que lo tenga.       |
| 13  | #97   | Hecho. `!>` + espacio al comienzo de un párrafo lo convierte en destacado.                                                                                                |
| 14  | #98   | **Pasa a 4.3.** El bloque es experimental, nunca salió en upstream, carga en memoria todos los documentos del espacio y no se puede acotar. Va con las vistas vinculadas. |

Los nombres de los tipos de columna y de los filtros siguen en inglés, como los que ya existían: el menú de las bases no está traducido. Traducirlo entero es una tarea aparte.

Después vienen:

- **4.2:** índice como bloque, fecha con hora y rango, vistas lista y galería, cada fila como página, base como página completa, importar CSV, mejor importación de Notion, vista lateral y bloquear página.
- **4.3:** relaciones y rollups, vistas vinculadas, fórmulas y columnas en modo página.

El plan anterior ponía las relaciones primero. Esta propuesta las deja para el final de la fase porque son lo más caro. Antes se juntan las piezas baratas que ya se notan en el uso diario.
