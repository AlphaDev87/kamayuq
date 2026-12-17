# Relevamiento de Notion

Fecha: 2026-12-17

Este relevamiento describe Notion tal como es hoy: funciones, estética y reglas de negocio. Es el primer paso de la fase 4. Con esto vamos a decidir qué replicar en Kamayuq y qué no, y después armar el plan. Acá no hay decisiones, solo lo que hace Notion.

Fuentes: el centro de ayuda oficial (notion.com/help), el changelog (notion.com/releases), la referencia de la API (developers.notion.com), la página de precios, mediciones propias sobre páginas públicas de Notion y un recorrido por la app con sesión iniciada, en una página de prueba (documento 6). Cada documento cita sus fuentes por sección. Lo que no se pudo confirmar está marcado "(sin confirmar)" y lo que sale de fuentes no oficiales, "(fuente de terceros)".

## Documentos

| #   | Documento                                                      | Qué cubre                                                                                                                                                                                   |
| --- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | [Editor y bloques](01-editor-bloques.md)                       | El modelo de bloques, el catálogo completo, los menús `/` y `@`, atajos, formato, comentarios, sugerencias, historial y bloqueo de página                                                   |
| 2   | [Bases de datos](02-bases-de-datos.md)                         | Fuentes de datos, todos los tipos de propiedad, relaciones, rollups, fórmulas (unas 90 funciones), vistas, filtros, formularios, botones, automatizaciones, permisos, importar y exportar   |
| 3   | [Organización y colaboración](03-organizacion-colaboracion.md) | Espacios y teamspaces, barra lateral, formas de abrir una página, permisos e invitados, búsqueda, notificaciones, wikis, plantillas, papelera, sin conexión, primer uso, Notion Sites       |
| 4   | [Planes, IA, API y seguridad](04-planes-ia-api.md)             | Precios y límites por plan, reglas de facturación, Notion AI y agentes, la API y el MCP, integraciones, seguridad y límites técnicos                                                        |
| 5   | [Estética e interfaz](05-estetica-ux.md)                       | Tipografía, paleta medida en claro y oscuro, espaciado, iconos y portadas, patrones de interacción, vistas de base, móvil y personalidad visual                                             |
| 6   | [La app con sesión iniciada](06-app-con-sesion.md)             | Barra lateral real, página nueva, el menú `/` completo en español, menús de página, Compartir, tipos de propiedad, configuración de vistas, relaciones, y la prueba de agrupar por relación |

Las capturas están en [capturas/](capturas/). Las de páginas públicas las describe el documento 5; las de la app, que llevan el prefijo `app-`, el documento 6.

## Lo más importante

### Bases de datos

- **Cada fila es una página completa**: arriba tiene propiedades y abajo admite cualquier bloque. Desde septiembre de 2025, una base es un contenedor de una o más **fuentes de datos**, y las propiedades viven en la fuente.
- **Relaciones**: pueden ir en un solo sentido o en los dos, y también contra la misma base. Sobre ellas se apoyan los **sub-ítems** y las **dependencias** entre tareas. Los rollups resumen datos de la base relacionada; no existe rollup de rollup.
- **Fórmulas 2.0**: tienen tipos, listas, `let`, `map` y `filter`, y pueden leer páginas relacionadas hasta dos saltos. No tienen bucles ni `random()`.
- **Vistas**: tabla, tablero, lista, galería, calendario, línea de tiempo, gráfico, feed, mapa, formulario y dashboards. Los filtros avanzados se anidan hasta 3 niveles.
- **Automatizaciones**: son solo de planes pagos. Agrupan las ediciones en ventanas de 3 segundos y una automatización no dispara a otra, aunque un botón sí puede dispararla.
- **Límites**: 250.000 filas y 500 propiedades por base.
- **Permisos por base y fila**: hay tres capas (editar solo contenido, permisos por fila según una propiedad persona, y solo crear). Además, desde diciembre de 2026 hay permisos por columna. Casi todo es de Business o Enterprise.
- **Importar y exportar es pobre**: el CSV solo agrega filas, y las relaciones salen como texto.

### Editor

- Hay 10 colores, los mismos para texto y fondo. El código admite más de 70 lenguajes, Mermaid incluido, y las ecuaciones usan KaTeX.
- En 2026 se sumaron pestañas, H4, un bloque HTML aislado y bloques propios hechos con código (beta, solo Business y Enterprise).
- Faltan cosas: no hay alineación de texto, ni tamaño de letra por texto, ni recordatorios recurrentes. En móvil no existen el menú `/` ni el asa ⋮⋮.
- Las sugerencias de edición solo funcionan en cinco tipos de bloque.

### Organización y colaboración

- Los permisos se heredan de la página padre. Si cambiás el acceso de una subpágina, se desvincula. Cuando hay más de un permiso, gana el más amplio.
- Los espacios de trabajo son silos. "Mover" una página a otro espacio en realidad la duplica, y se pueden romper enlaces y relaciones.
- La papelera tiene dos etapas de 30 días y no se puede vaciar.
- **Sin conexión**: funciona solo en escritorio y móvil, se activa página por página y de cada base baja solo las primeras 50 filas. Es el punto opuesto al local-first de Kamayuq.
- **Idioma y zona horaria**: son por persona, no por espacio. La interfaz está en 22 idiomas, con español de España y de Latinoamérica.

### Planes e IA

- **Precios**: Gratis, Plus (USD 10), Business (USD 20) y Enterprise, por persona por mes con pago anual.
- **Tope del plan gratuito**: 1.000 bloques con dos o más personas, y desde noviembre de 2026 5.000 si es una sola. Borrar no libera cupo.
- **La IA completa está solo en Business y Enterprise** y se cobra con créditos. Usar una clave de API propia existe solo en Enterprise y en alfa privada. Ver el issue #83: en Kamayuq queremos ofrecerlo.
- **API**: 180 a 600 pedidos por minuto según el plan. La búsqueda es solo por título. Hay un MCP oficial alojado por Notion.

### Estética

- La interfaz es casi monocroma, en grises cálidos, con un solo azul de acción (`#2383e2`). El texto principal es `#2c2c2b` en claro y `#f0efed` sobre `#191919` en oscuro.
- **Tipografía**: el cuerpo usa la fuente del sistema, con Lyon-Text como serif e iA Writer Mono como mono. Tamaños: título 40px, H2 24px, H3 20px y cuerpo 16px con interlineado 24px.
- **Layout**: la columna de lectura mide hasta 720px con márgenes de al menos 96px. La portada mide 270px de alto y el icono, 78px. El side peek ocupa la mitad derecha de la pantalla.
- **Microcopy**: es en inglés coloquial. El placeholder de una página nueva dice "Write, press 'space' for AI, or '/' for commands".

## Lo que este relevamiento no cubre

- **La Configuración del espacio** (preferencias, miembros, teamspaces): no se pudo abrir en el recorrido con sesión.
- **El primer uso de una cuenta nueva:** sale de análisis de terceros. Lo resolvería una cuenta de prueba.
- **Las fórmulas que leen relaciones a dos saltos:** documentadas, pero no probadas.
- **El espacio de Notion de la Red:** serviría para priorizar según lo que de verdad se usa. Lo permitiría el conector de Notion, que hoy está desconectado.
- **La comparación con lo que Kamayuq ya tiene:** una primera versión, de diciembre de 2026, está en [plan-fase-4-notion.md](../plan-fase-4-notion.md). Se actualiza cuando decidamos qué replicar.

## Próximo paso

Recorrer este relevamiento y decidir, por área, qué replicar, qué adaptar y qué descartar. Con eso se actualiza el plan de la fase 4.
