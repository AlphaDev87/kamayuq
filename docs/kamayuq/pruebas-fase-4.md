# Pruebas manuales de la fase 4

Actualizado: 2026-12-28

Casos para probar a mano en `staging.kamayuq.com.ar`, con la sesión iniciada. Antes de empezar, recargá la página para tomar la versión nueva y creá una página vacía para las pruebas.

Los casos con ⚠️ todavía no los probó nadie: conviene empezar por esos. Marcá cada caso cuando dé el resultado esperado. Si falla, anotá el código (por ejemplo, D-04), qué viste y en qué navegador.

## Desplegable (#86, PR #111)

- [ ] **D-01 · Crear.** En una línea vacía, escribí `>>` y un espacio. → Aparece cerrado, con una sola flecha gris y "Desplegable" en gris como título.
- [ ] **D-02 · Buscar en el menú.** Escribí `/desplegable`. → Aparece "Lista desplegable", con el atajo `>>` a la derecha, y al elegirla crea el bloque cerrado.
- [ ] **D-03 · Escribir adentro con Enter.** Escribí un título, abrí el desplegable con la flecha, poné el cursor al final del título y apretá Enter. → El cursor baja a una línea con sangría, dentro del desplegable.
- [ ] **D-04 · Escribir adentro con un clic.** Abrí un desplegable sin contenido. → Muestra "Bloque desplegable vacío. Haz clic o agrega bloques dentro."; al hacer clic, el aviso desaparece, podés escribir y la flecha pasa de gris a blanca (negra en el tema claro).
- [ ] **D-05 · Salir.** Al final del contenido, apretá Enter dos veces. → La línea vacía sale del desplegable y seguís escribiendo afuera.
- [ ] **D-06 · Enter con el desplegable cerrado.** Creá uno, escribí "Item 1", Enter, "Item 2", Enter, "Item 3". → Quedan tres desplegables cerrados, uno debajo del otro. Con uno cerrado que tenga contenido, Enter tampoco lo cambia.
- [ ] **D-07 · Cerrar con el cursor adentro.** Escribí adentro y, sin mover el cursor, cerralo con la flecha y seguí escribiendo. → El texto va al título, no al contenido oculto.
- [ ] **D-08 · Enter al principio del título.** → Aparece un desplegable vacío arriba. El original conserva título y contenido.
- [ ] **D-09 · Enter en medio del título, abierto.** → Lo que estaba a la derecha del cursor pasa a ser la primera línea de adentro.
- [ ] **D-10 · Convertir en texto.** En un desplegable sin título ni contenido, apretá Enter. → Se convierte en un párrafo común.
- [ ] **D-11 · Deshacer.** Repetí D-03 y D-09 y apretá Cmd+Z (Ctrl+Z en Windows). → Vuelve al estado anterior sin perder texto.
- [ ] **D-12 · Recargar.** Dejá un desplegable con contenido y recargá. → El título y el contenido siguen ahí.
- [ ] **D-13 · Tema oscuro.** Cambiá el tema. → La flecha y los textos de ayuda se leen bien en los dos.
- [ ] ⚠️ **D-14 · Arrastrar un bloque.** Abrí un desplegable vacío y arrastrá un párrafo hacia adentro, primero en línea recta desde la manija y después llevando el puntero sobre el texto. Repetilo con uno que ya tenga contenido y después sacá el párrafo. → La línea de color marca dónde va a caer, con sangría si es adentro; el bloque queda ahí y no se pierde. Cmd+Z lo devuelve.
- [ ] ⚠️ **D-15 · Uno dentro de otro.** Creá un desplegable adentro de otro y cerrá el de afuera. → Se oculta todo; al abrirlo, el de adentro sigue igual.
- [ ] ⚠️ **D-19 · Mover hacia uno cerrado.** Con un desplegable cerrado, poné el cursor en el bloque de abajo y apretá Tab; repetí arrastrándolo hasta el borde derecho del desplegable. → El desplegable se abre y el bloque queda a la vista.
- [ ] ⚠️ **D-16 · Pizarra.** Pasá la página a modo pizarra y repetí D-03, D-04 y D-07.
- [ ] ⚠️ **D-17 · Celular.** Abrí la página desde el celular y repetí D-03, D-04 y D-05.
- [ ] ⚠️ **D-18 · Páginas viejas.** Abrí una página anterior que ya tenga desplegables. → Se ven con la flecha nueva y con su contenido.

## Fecha con hora y rango (#101, PR #110)

Preparación: insertá una tabla con `/`, agregá una columna de tipo "Fecha" y creá tres filas.

- [ ] **F-01 · Un día.** Hacé clic en la celda y elegí un día. → La celda muestra la fecha como `28/12/2026`. El panel está en español: meses, días y opciones.
- [ ] **F-02 · Incluir hora.** Activá "Incluir hora". → Se agrega 09:00. Cambiala a 14:30 → la celda muestra `28/12/2026 14:30`.
- [ ] **F-03 · Rango.** En otra fila, elegí un día, activá "Fecha de fin" y elegí un día posterior. → La celda muestra las dos fechas.
- [ ] **F-04 · Rango con hora.** Activá "Incluir hora" en el rango de F-03. → El inicio y el fin quedan a las 09:00 (si son el mismo día, el fin queda a las 10:00), y se pueden cambiar por separado.
- [ ] **F-05 · Fin anterior al inicio.** En un rango, elegí un fin anterior al inicio. → Las dos fechas quedan en el día elegido; nunca un rango al revés.
- [ ] **F-06 · Quitar.** Desactivá "Incluir hora" y "Fecha de fin". → Queda solo el día de inicio.
- [ ] **F-07 · Borrar.** Tocá "Borrar". → La celda queda vacía.
- [ ] **F-08 · Cerrar el panel.** Hacé un cambio y cerralo con Escape; repetí con un clic afuera. → En los dos casos el cambio queda guardado.
- [ ] **F-09 · Recargar.** Recargá la página. → Las horas y los rangos siguen igual.
- [ ] **F-10 · Bases viejas.** Abrí una base anterior con fechas. → Se ven igual que antes.
- [ ] ⚠️ **F-11 · Ordenar y filtrar.** Ordená por la columna y probá los filtros "Hoy" y "Esta semana". → Usan la fecha de inicio, aunque la celda tenga hora o rango.
- [ ] ⚠️ **F-12 · Ver el rango en el calendario.** Creá una vista calendario basada en la columna. → El rango ocupa todos sus días.
- [ ] ⚠️ **F-13 · Mover en el calendario.** Arrastrá a otro día una fila con rango y hora. → Conserva la hora y la duración.
- [ ] ⚠️ **F-14 · Estirar en el calendario.** Arrastrá el borde de una fila con rango. → Cambia la fecha de fin, y la celda de la tabla también.
- [ ] ⚠️ **F-15 · Copiar y pegar.** Copiá una celda con rango y hora y pegala en otra fila. → Queda igual a la original.
- [ ] ⚠️ **F-16 · Celular.** Repetí F-01 a F-03 desde el celular. Antes, en el celular, activá Configuración › Experimental Features › Enable Mobile Database Editing: sin eso las bases son de solo lectura. → El panel entra en la pantalla y se puede usar; "Listo" guarda.
- [ ] ⚠️ **F-17 · Chasqui escribe.** Pedile: "agregá una fila con la reunión del 5 de enero de 15:00 a 16:30". → La celda muestra ese día y esas horas, sin corrimiento horario.
- [ ] ⚠️ **F-18 · Chasqui lee.** Preguntale cuándo es esa reunión. → Responde el mismo día y las mismas horas.
- [ ] ⚠️ **F-19 · Dos sesiones.** Abrí la base en dos navegadores y cambiá una fecha en uno. → El otro se actualiza solo.
- [ ] **F-20 · Escribir la fecha.** Abrí una celda vacía y escribí `5/1/2027` y Enter. → Queda ese día. Con `31/02/2027` no cambia nada.
- [ ] **F-21 · Formato de fecha.** En el panel, abrí "Formato de fecha" y probá cada opción. → Cambia en toda la columna, no solo en esa celda. También está en el menú de la columna.
- [ ] **F-22 · Formato de hora.** Con "Incluir hora" activado, probá 12 horas, 24 horas y Oculto. → Cambia en toda la columna; con Oculto la hora se conserva pero no se ve.
- [ ] **F-23 · Rango en el calendario del panel.** Abrí una celda con rango. → Los días del rango están pintados y hoy se ve con un círculo rojo.
- [ ] **F-24 · Panel de información.** Abrí una página que sea fila de una base, desplegá "Información" y la sección de la base. → La fecha se ve con su hora y su fin; al cambiar el día se conservan.

**Esperado, no es un error:** una app de escritorio instalada antes de este cambio muestra vacías las celdas con hora o rango. No las borra.

## Tramo 4.1 (#85 a #97, PR #99 y #100)

### Página

- [ ] **P-01 · Página nueva.** → El título y el primer párrafo muestran la ayuda en español.
- [ ] ⚠️ **P-02 · Portada.** Pasá el mouse sobre el título → "Agregar portada". Probá un degradado, subí una imagen, cambiala y quitala.
- [ ] **P-03 · Destacado.** Escribí `!>` y un espacio. → Crea un destacado.
- [ ] ⚠️ **P-04 · Video y audio.** Insertalos con `/`, subí un archivo de cada uno, reproducilos, recargá y volvé a reproducirlos.

### Base de datos

- [ ] **B-01 · Tipos en español.** Abrí el menú de una columna → "Tipo". → Los nombres están en español y se encuentran buscando "fecha" y también "date".
- [ ] **B-02 · Estado.** → Ofrece Sin empezar, En curso y Listo. En una vista tablero, arrastrar una tarjeta cambia su estado.
- [ ] **B-03 · Correo electrónico y teléfono.** Escribí un valor válido. → Se convierte en enlace.
- [ ] **B-04 · Número.** En "Formato de número", elegí Peso argentino. → El valor se muestra como moneda.
- [ ] **B-05 · ID único.** Borrá una fila y agregá otra. → El número borrado no se vuelve a usar.
- [ ] ⚠️ **B-06 · Última edición y Editado por.** Editá una celda, si podés con otra cuenta. → Cambian la hora y el nombre.
- [ ] **B-07 · Ajustar texto.** Activalo en una columna con texto largo. → El texto baja de línea en lugar de cortarse.
- [ ] **B-08 · Filtros de fecha.** Probá Hoy, Esta semana y Últimos 7 días. → Muestran solo las filas que corresponden.
- [ ] **B-09 · Recargar.** → Las columnas, las vistas y los filtros siguen igual.
- [ ] **B-10 · Chasqui.** Pedile que agregue una fila. → Aparece con los valores pedidos.

## Pendiente conocido

"Untitled", "Table View", "Title" y los demás nombres del menú `/` todavía salen en inglés. No hace falta reportarlos.
