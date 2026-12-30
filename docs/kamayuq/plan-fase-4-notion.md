# kamayuq: bases de datos y funciones al nivel de Notion — plan

Fecha: 2026-12-07 · Actualizado: 2026-12-28

## Resumen

La fase 4 acerca Kamayuq a Notion, sobre todo en las bases de datos. El 2026-12-17 se hizo un [relevamiento completo de Notion](relevamiento-notion/README.md) y un [filtro](relevamiento-notion/filtro-fase-4.md) que cruza cada función con lo que Kamayuq ya tiene. De ahí salen tres tramos, ordenados de lo más barato a lo más caro:

- **4.1, básico y de complejidad baja:** 14 piezas (issues #85 a #98, etiqueta `fase-4-notion`), hechas en la rama `fase-4-1` salvo dos que pasan a tramos siguientes: el índice como bloque (#96, a 4.2) y el bloque "todas las tareas" (#98, a 4.3). El detalle está en [filtro-fase-4.md](relevamiento-notion/filtro-fase-4.md#resultado-del-tramo-41).
- **4.2, el núcleo de complejidad media:** índice como bloque, fecha con hora y rango, vistas lista y galería, cada fila como página, base como página completa, importar CSV, mejor importación de Notion, vista lateral y bloquear página.
- **4.3, complejidad alta:** relaciones y rollups, vistas vinculadas (y con ellas una vista de todas las tareas del espacio), fórmulas y columnas en modo página.

La versión anterior de este plan ponía las relaciones primero. Ahora quedan para el final de la fase, porque son lo más caro, y antes van las piezas baratas que se notan en el uso diario.

Casi todo vive dentro de los documentos y no necesita migraciones del servidor.

## Lo que Kamayuq ya tiene

Revisado en el código el 2026-12-17. El detalle de editor, organización e interfaz está en el [filtro](relevamiento-notion/filtro-fase-4.md#lo-que-kamayuq-ya-tiene-y-notion-también).

| Función                                        | Estado                                                                                                                                                                      | Dónde está                                                                                                                                                        |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ordenar por varios criterios                   | Funciona                                                                                                                                                                    | [sort/manager.ts](../../blocksuite/affine/data-view/src/core/sort/manager.ts)                                                                                     |
| Filtros con grupos Y/O anidados                | Funciona; en fechas, también por día y relativos (#93)                                                                                                                      | [filter/types.ts](../../blocksuite/affine/data-view/src/core/filter/types.ts)                                                                                     |
| Agrupar filas por columna                      | Funciona (selección, texto, número, casilla, fecha, persona); sin subagrupar                                                                                                | [core/group-by](../../blocksuite/affine/data-view/src/core/group-by)                                                                                              |
| Vistas tabla, tablero y calendario             | Funcionan; el calendario solo por mes                                                                                                                                       | [views/index.ts](../../blocksuite/affine/blocks/database/src/views/index.ts)                                                                                      |
| Estadísticas al pie de columna                 | Funcionan, solo en tabla                                                                                                                                                    | [core/statistics](../../blocksuite/affine/data-view/src/core/statistics)                                                                                          |
| Columnas de blocksuite                         | texto, número (con monedas), selección simple y múltiple, fecha (con hora y rango desde #101), casilla, progreso, enlace, fecha de creación. Imagen existe pero está oculta | [database/src/properties/index.ts](../../blocksuite/affine/blocks/database/src/properties/index.ts)                                                               |
| Columnas que agrega el frontend                | **persona, archivo y creado por**                                                                                                                                           | [database-block/properties](../../packages/frontend/core/src/blocksuite/database-block/properties/index.ts)                                                       |
| Abrir una fila                                 | Peek centrado; para escribir adentro hay que crear una página enlazada                                                                                                      | [database-block.ts](../../blocksuite/affine/blocks/database/src/database-block.ts)                                                                                |
| Bloque que junta las tareas de todo el espacio | Existe, pero está apagado por la bandera `enable_block_query` (issue #98)                                                                                                   | [blocks/data-view](../../blocksuite/affine/blocks/data-view/src/data-source.ts)                                                                                   |
| Propiedades de página y colecciones con reglas | Funcionan                                                                                                                                                                   | [workspace-property](../../packages/frontend/core/src/modules/workspace-property) y [collection-rules](../../packages/frontend/core/src/modules/collection-rules) |
| Importar y exportar bases                      | Importa desde Notion (HTML) con seis tipos de columna; exporta a Markdown y HTML; sin CSV                                                                                   | [adapters](../../blocksuite/affine/blocks/database/src/adapters)                                                                                                  |
| Canvas, mapas mentales y pizarra               | Funcionan; Notion no lo tiene                                                                                                                                               | modo edgeless                                                                                                                                                     |

La base de datos guarda todo dentro de su bloque: `columns`, `views` y `cells` (fila → columna → valor). Cada fila es un bloque hijo. Ese bloque es el único que conoce sus datos, y de ahí salen las brechas grandes del tramo 4.3.

## Diseño técnico (tramo 4.3)

La clave es una referencia estable a una base de datos: `{docId, blockId}`. Con esa referencia se pueden hacer las relaciones, los rollups y las vistas enlazadas, por eso van juntas en el tramo 4b.

### Relaciones

- Nuevo tipo de columna `relation`, al lado de las de `blocks/database/src/properties`.
- Datos de la columna: la base destino (`docId`, `blockId`) y si la relación es de ida y vuelta.
- Valor de la celda: la lista de IDs de fila de la base destino.
- Ida y vuelta: al crear la columna se crea la columna espejo en la base destino. Cada cambio se escribe en los dos lados. Si el destino está en otro documento, hay que abrirlo y escribir ahí también.
- La celda muestra las filas vinculadas como etiquetas, con un selector que busca en la base destino.

### Rollups

- Nuevo tipo de columna `rollup`, de solo lectura: elige una columna de relación, una columna de la base destino y un cálculo (contar, sumar, promedio, mínimo, máximo, mostrar valores).
- Los cálculos ya existen para las estadísticas al pie de columna (`data-view/src/core/statistics`) y se pueden reusar.
- El valor se calcula al mostrar, no se guarda.

### Vistas enlazadas

- Nuevo bloque `affine:database-view` que guarda la referencia a la base y sus propias `views` (filtros, orden, agrupación, tipo).
- Usa como fuente los datos de la base original (`DatabaseBlockDataSource`) y lee o escribe filas en ella; solo las vistas son propias.
- El bloque `data-view` ya lee documentos de todo el espacio (`blocks/data-view/src/data-source.ts`) y sirve de modelo para eso.
- Se agrega al menú de barra (/) como "Vista de base existente", con un buscador de bases.

### Fórmulas

- Nuevo tipo de columna `formula`, de solo lectura, con un lenguaje chico: aritmética, comparaciones, `if`, funciones de texto y de fecha, y `prop("Nombre")` para leer otra columna.
- El filtro ya tiene un sistema de expresiones (`data-view/src/core/expression`) que se puede extender en lugar de escribir uno nuevo.
- Se evalúa en el navegador, sin `eval`, con un intérprete propio.

### Columnas y vistas nuevas

- Persona y creado por ya existen (los agrega el frontend). Última edición y última edición por llegaron en el tramo 4.1 (#91): leen la fecha y el autor de la última edición de la fila, que ahora también se actualizan al editar una celda.
- Email, teléfono, ID único y archivo son variantes de las columnas existentes.
- Línea de tiempo y galería son vistas nuevas en `data-view/src/view-presets`, al lado de tabla, kanban y calendario.

## Diseño técnico: fecha con hora y rango (#101)

- Un día solo se sigue guardando como número. Una fecha con hora o con fin se guarda como `{ start, end?, time? }` ([value.ts](../../blocksuite/affine/data-view/src/property-presets/date/value.ts)). Las celdas existentes no cambian.
- Una versión vieja de la app (por ejemplo, la de escritorio ya instalada) muestra vacías las celdas con hora o rango, pero no las borra.
- Los filtros, el orden y el agrupado usan la fecha de inicio.
- El calendario dibuja el rango si la vista no tiene una columna de fin. Al mover la fila se conservan la hora y la duración.
- La IA lee y escribe la hora en ISO con zona horaria, y el rango como `inicio/fin`.
- El formato de fecha y de hora es de la columna (`dateFormat` y `timeFormat` en sus datos). Sin elegir uno, sigue el idioma de quien mira: `28/12/2026` en español.
- Al copiar o exportar, el texto va siempre como `2026-12-28`; al pegar se acepta también el formato de la columna.
- Los recordatorios se hacen después, aparte: necesitan trabajo en el servidor. La zona horaria por celda queda descartada (decisión del 2026-12-30).

## Encaje en el plan por fases

Las fases 0 a 3 están cerradas: base y staging, emancipación, rebranding y paridad (con el corte a producción del 2026-12-16), y la app de escritorio sin firmar (#78). La fase 4 es la actual.

```mermaid
flowchart LR
  F3["Fases 0–3<br/>(cerradas)"] --> F4["Fase 4<br/>Estilo Notion<br/>(en curso)"] --> F5["Fase 5<br/>IA"]
  subgraph F4T["Fase 4 en tres tramos"]
    A["4.1 · Básico y barato<br/>14 piezas, #85–#98"] --> B["4.2 · Núcleo<br/>fila como página, vistas, CSV"] --> C["4.3 · Motor relacional<br/>relaciones, rollups, fórmulas"]
  end
  F4 -.-> F4T
```

El diseño técnico de arriba corresponde al tramo 4.3, salvo donde se indica un issue de la 4.2.

## Riesgos y decisiones abiertas

| Riesgo                                     | Qué puede pasar                                                                                                       | Cómo se maneja                                                                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Bases en otros documentos                  | Para mostrar una relación o una vista enlazada hay que cargar otro documento; en espacios grandes eso puede ser lento | Cargar el documento destino solo cuando se abre la celda o la vista, y guardar en la celda un texto de respaldo con el título de la fila |
| Relaciones de ida y vuelta desincronizadas | Si se edita sin conexión o se borra una fila, un lado puede quedar apuntando a una fila que ya no existe              | Ignorar al mostrar los IDs que no existen y limpiar los dos lados en la próxima escritura                                                |
| Permisos                                   | Una vista enlazada puede mostrar datos de un documento que el usuario no puede leer                                   | Hoy los permisos son por espacio, así que no pasa; revisar si algún día se agregan permisos por página                                   |
| Exportar e importar                        | Markdown, HTML y PDF no saben qué hacer con relaciones ni fórmulas                                                    | Exportar el valor que se ve (títulos, resultado de la fórmula)                                                                           |
| IA y búsqueda                              | El indexador y la IA no conocen los tipos nuevos                                                                      | Indexar el texto que se ve; dejar el resto para la fase 5                                                                                |

Decisiones que tiene que tomar el producto antes del tramo 4.3:

- ¿Relaciones de ida y vuelta siempre, o que el usuario elija? Notion deja elegir, con límite y bidireccional opcional.
- ¿Las fórmulas siguen la sintaxis de Notion, para que importar sea más fácil, o una propia y más simple?
- ¿Hace falta importar bases de Notion con sus relaciones?

## Próximos pasos

- [x] Tramo 4.1: issues #85 a #98 (#96 pasa a 4.2 y #98 a 4.3), en staging desde los PR #99 y #100
- [ ] Probar en staging con los [casos de prueba manuales](pruebas-fase-4.md) y pasar a `main` y a producción
- [x] Crear los issues del tramo 4.2: #101 a #109, más #96
- [ ] Tramo 4.2, en la rama `fase-4-2`:
  - [x] Fecha con hora y rango (#101)
  - [ ] Cada fila como página (#104)
  - [ ] Vista lista (#102) y vista galería (#103)
  - [ ] Base como página completa (#105)
  - [ ] Importar CSV (#106) y más tipos de columna desde Notion (#107)
  - [ ] Vista lateral (#108), bloquear página (#109) e índice como bloque (#96)
- [ ] Responder las decisiones abiertas antes del tramo 4.3
- [ ] Prototipo corto del bloque de vista enlazada, para medir cuánto tarda en cargar una base de otro documento
