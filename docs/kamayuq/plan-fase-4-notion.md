# kamayuq: bases de datos relacionales al nivel de Notion — plan

Fecha: 2026-12-07

## Resumen

Las bases de datos de kamayuq ganan relaciones, rollups, vistas enlazadas y fórmulas en la **fase 4 (funciones estilo Notion)**, que ya estaba en el plan. Se divide en tres tramos: 4a columnas nuevas, 4b motor relacional y 4c fórmulas y vistas nuevas.

Ordenar por varios criterios y filtrar con grupos Y/O ya funciona en AFFiNE, así que no hace falta construirlo. El canvas (modo edgeless) es una ventaja sobre Notion, no algo que falte.

Todo esto vive dentro de los documentos y no necesita migraciones del servidor. Por eso no frena el corte a producción y se puede hacer antes o después de él.

## Lo que AFFiNE ya tiene

Revisado en el código de blocksuite el 7 de diciembre de 2026.

| Función                                                                                                           | Estado                        | Dónde está                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ordenar por varios criterios (1º prioridad, 2º fecha, 3º nombre)                                                  | Funciona                      | [sort/manager.ts](../../blocksuite/affine/data-view/src/core/sort/manager.ts) (lista `sortBy`)                                                                                                           |
| Filtros con grupos Y/O anidados                                                                                   | Funciona, con pantalla        | [filter/types.ts](../../blocksuite/affine/data-view/src/core/filter/types.ts) y [group-panel-view.ts](../../blocksuite/affine/data-view/src/widget-presets/quick-setting-bar/filter/group-panel-view.ts) |
| Agrupar filas por columna                                                                                         | Funciona                      | [core/group-by](../../blocksuite/affine/data-view/src/core/group-by)                                                                                                                                     |
| Vistas tabla, kanban y calendario                                                                                 | Funcionan                     | [view-presets](../../blocksuite/affine/data-view/src/view-presets)                                                                                                                                       |
| Estadísticas al pie de columna                                                                                    | Funcionan                     | [view-presets/table/stats](../../blocksuite/affine/data-view/src/view-presets/table/stats)                                                                                                               |
| Columnas: texto, número, selección simple y múltiple, fecha, casilla, progreso, imagen, enlace, fecha de creación | Funcionan                     | [database/src/properties/index.ts](../../blocksuite/affine/blocks/database/src/properties/index.ts)                                                                                                      |
| Bloque que junta bloques de todas las páginas (por ejemplo, tareas)                                               | Funciona                      | [blocks/data-view](../../blocksuite/affine/blocks/data-view/src/data-source.ts) (lee todos los documentos del espacio)                                                                                   |
| Propiedades de página y colecciones con reglas                                                                    | Funcionan                     | [workspace-property](../../packages/frontend/core/src/modules/workspace-property) y [collection-rules](../../packages/frontend/core/src/modules/collection-rules)                                        |
| Canvas, mapas mentales y pizarra                                                                                  | Funcionan, Notion no lo tiene | modo edgeless                                                                                                                                                                                            |

La base de datos guarda todo dentro de su bloque: `columns`, `views` y `cells` (fila → columna → valor). Cada fila es un bloque hijo. Ese bloque es el único que conoce sus datos, y de ahí salen las tres brechas grandes.

## Lo que falta frente a Notion

Las relaciones son la brecha más importante: sin ellas no se puede armar un CRM ni un proyecto con sus tareas. Ordenado de más a menos importante para el usuario; el costo es una estimación para una persona trabajando sobre el código actual.

| #   | Función                                                                             | Para qué sirve                                                                             | Costo estimado                                  | Tramo                |
| --- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------- | -------------------- |
| 1   | Relaciones entre bases                                                              | Vincular filas de dos bases (proyecto ↔ tareas, cliente ↔ contactos)                       | Alto, 3 a 4 semanas                             | 4b                   |
| 2   | Rollups                                                                             | Traer y resumir datos de la base relacionada (cantidad de tareas abiertas, suma de montos) | Medio, 1 a 2 semanas, después de las relaciones | 4b                   |
| 3   | Vistas enlazadas                                                                    | Mostrar una base existente en otra página, con sus propios filtros, orden y tipo de vista  | Medio, 2 semanas                                | 4b                   |
| 4   | Fórmulas                                                                            | Columnas calculadas: días de atraso, totales, estados derivados                            | Alto, 3 semanas                                 | 4c                   |
| 5   | Columnas nuevas: persona, archivo, última edición, autor, ID único, email, teléfono | Datos comunes que hoy se cargan como texto                                                 | Bajo, 2 a 4 días cada una                       | 4a                   |
| 6   | Vista línea de tiempo (Gantt)                                                       | Planificar proyectos con fechas de inicio y fin                                            | Medio, 2 semanas                                | 4c                   |
| 7   | Vista galería                                                                       | Tarjetas con imagen de portada                                                             | Bajo, 1 semana                                  | 4c                   |
| 8   | Plantillas de fila y botones                                                        | Crear una fila con valores ya cargados con un clic                                         | Medio, 1 a 2 semanas                            | 4c                   |
| 9   | Formularios que cargan filas                                                        | Recibir datos sin dar acceso al espacio                                                    | Medio, 2 semanas                                | después de la fase 4 |
| 10  | Automatizaciones de base (al cambiar el estado, asignar o avisar)                   | Ahorrar pasos repetidos en equipos                                                         | Alto                                            | después de la fase 4 |
| 11  | Permisos por página e invitados a una sola página                                   | Colaborar con gente de afuera                                                              | Alto, toca el servidor                          | después de la fase 4 |

Las estimaciones no están medidas: sirven para ordenar, no para comprometer fechas.

## Diseño técnico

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

- Persona, autor y última edición leen los miembros del espacio y el historial de la fila.
- Email, teléfono, ID único y archivo son variantes de las columnas existentes.
- Línea de tiempo y galería son vistas nuevas en `data-view/src/view-presets`, al lado de tabla, kanban y calendario.

## Encaje en el plan por fases

Todo entra en la fase 4, que ya estaba reservada para funciones estilo Notion. El plan está acordado pero no escrito en el repo: la fase 1 tiene sus issues (#6, #8 a #14) y el PR #15 abierto, y de la 2 en adelante todavía no hay issues.

```mermaid
flowchart LR
  F0["Fase 0<br/>Base y staging<br/>(hecha)"] --> F1["Fase 1<br/>Emancipación<br/>(en curso)"]
  F1 --> F2["Fase 2<br/>Rebranding"] --> F3["Fase 3<br/>Escritorio"] --> F4["Fase 4<br/>Estilo Notion"] --> F5["Fase 5<br/>IA"]
  subgraph F4T["Fase 4 en tres tramos"]
    A["4a · Columnas nuevas<br/>(puede ir en paralelo a 2 y 3)"] --> B["4b · Motor relacional<br/>relaciones, rollups, vistas enlazadas"] --> C["4c · Fórmulas y vistas<br/>fórmulas, línea de tiempo, galería, plantillas"]
  end
  F4 -.-> F4T
```

La fase 0 y staging están hechas, la 1 está en curso. El tramo 4a no depende de nada y se puede hacer en paralelo con las fases 2 y 3. El 4b es el núcleo y va primero dentro de la fase 4. El 4c usa las relaciones del 4b, porque los rollups y las fórmulas leen datos de otras bases.

| Tramo | Qué incluye                                                                | Depende de                                                         | Estimación    |
| ----- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------- |
| 4a    | Columnas nuevas (fila 5 de la tabla de brechas)                            | Nada                                                               | 2 a 3 semanas |
| 4b    | Relaciones, rollups, vistas enlazadas (filas 1 a 3)                        | Nada; conviene después de la fase 2 para no tocar textos dos veces | 6 a 8 semanas |
| 4c    | Fórmulas, línea de tiempo, galería, plantillas de fila (filas 4, 6, 7 y 8) | 4b                                                                 | 6 a 8 semanas |

Que la fase 5 (IA) vaya después tiene una ventaja: la IA puede aprovechar las relaciones para responder sobre los datos de las bases. Formularios, automatizaciones y permisos por página quedan para después de la fase 4.

## Riesgos y decisiones abiertas

| Riesgo                                     | Qué puede pasar                                                                                                       | Cómo se maneja                                                                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Bases en otros documentos                  | Para mostrar una relación o una vista enlazada hay que cargar otro documento; en espacios grandes eso puede ser lento | Cargar el documento destino solo cuando se abre la celda o la vista, y guardar en la celda un texto de respaldo con el título de la fila |
| Relaciones de ida y vuelta desincronizadas | Si se edita sin conexión o se borra una fila, un lado puede quedar apuntando a una fila que ya no existe              | Ignorar al mostrar los IDs que no existen y limpiar los dos lados en la próxima escritura                                                |
| Permisos                                   | Una vista enlazada puede mostrar datos de un documento que el usuario no puede leer                                   | Hoy los permisos son por espacio, así que no pasa; revisar si algún día se agregan permisos por página                                   |
| Exportar e importar                        | Markdown, HTML y PDF no saben qué hacer con relaciones ni fórmulas                                                    | Exportar el valor que se ve (títulos, resultado de la fórmula)                                                                           |
| IA y búsqueda                              | El indexador y la IA no conocen los tipos nuevos                                                                      | Indexar el texto que se ve; dejar el resto para la fase 5                                                                                |

Decisiones que tiene que tomar el producto:

- ¿Adelantar el tramo 4a junto con las fases 2 y 3, o esperar a la fase 4 completa?
- ¿Relaciones de ida y vuelta siempre, o que el usuario elija? Notion deja elegir.
- ¿Las fórmulas siguen la sintaxis de Notion, para que importar sea más fácil, o una propia y más simple?
- ¿Hace falta importar bases de Notion con sus relaciones? Si es así, va como tarea aparte en 4b.

## Próximos pasos

- [ ] Cerrar la fase 1: CI en verde y merge del PR #15 a `staging`
- [ ] Crear la etiqueta `fase-4-notion` en el repo y un issue por fila de la tabla de brechas (1 a 8)
- [ ] Responder las decisiones abiertas antes de empezar 4b
- [ ] Prototipo corto del bloque de vista enlazada, para medir cuánto tarda en cargar una base de otro documento
