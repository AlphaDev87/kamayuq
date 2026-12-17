# Notion por dentro: la app con sesión iniciada

Fecha: 2026-12-17

Este documento completa los otros cinco con lo que se ve adentro de la app. El recorrido se hizo en app.notion.com, en una cuenta del plan gratuito con la interfaz en español. Todas las pruebas se hicieron en una página nueva, creada para esto y borrada al final, sin tocar el resto del espacio.

Los textos están copiados tal como aparecen en la interfaz. Las capturas tienen el prefijo `app-` en [capturas/](capturas/) y muestran solo la página de prueba: no se ven la barra lateral ni datos de la cuenta.

## Lo que este recorrido confirma o corrige

| Tema                                 | Resultado                                                                                                                                                                                                                                                                          |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agrupar un tablero por relación      | **Se puede.** La relación aparece entre las opciones de "Agrupar por", en tabla y en tablero. Al pasar una base a tablero, Notion eligió sola la relación para las columnas y creó el grupo "Sin Proyectos". Esto resuelve la contradicción de la ayuda que señala el documento 2. |
| Agrupar por una fórmula              | Con una fórmula vacía, **no aparece** entre las opciones de agrupación (solo Nombre y la relación). No se probó con una fórmula ya escrita, así que no queda del todo confirmado.                                                                                                  |
| Tratamiento en español               | La interfaz en español habla de **tú**: "Escribe aquí para buscar", "Presiona / para insertar bloques", "Elige una opción". Coincide con la decisión que ya tomó Kamayuq (#31).                                                                                                    |
| H4 y encabezados desplegables        | Existen. El menú `/` tiene "Encabezado 4" con el atajo `####` y "Encabezado desplegable 1" a "4".                                                                                                                                                                                  |
| Automatizaciones en el plan gratuito | Están bloqueadas. El menú muestra "Edita propiedades, crea páginas, envía actualizaciones y más de forma automática" con el botón "Mejorar plan ahora".                                                                                                                            |

Lo que no se pudo cubrir:

- **La Configuración del espacio:** no abrió con el atajo ni desde los menús probados.
- **Las fórmulas que leen relaciones a dos saltos:** hacía falta armar una tercera base.
- **El primer uso de una cuenta nueva:** hace falta una cuenta recién creada.

## Barra lateral y barra superior

Así es la barra lateral, de arriba hacia abajo:

- Botones "Cerrar la barra lateral", "Bandeja de entrada" (con un contador de no leídos) y "Nueva página".
- El buscador "Buscar o preguntar" (⌘K), que mezcla la búsqueda con la IA.
- Tres pestañas: **Inicio**, **Chatear** y **Reuniones**.
- Las secciones: **Próximos eventos** (con "Conecta tu calendario"), **Favoritos**, **Agentes**, **Compartido** y **Privado**.
- Abajo:
  - el nombre de la cuenta;
  - "Novedades, ayuda, contacto y más...";
  - "Personalizar la barra lateral";
  - "Biblioteca, papelera, más…";
  - "Mejorar plan".

El menú "Biblioteca, papelera, más…" ofrece:

- Biblioteca
- Anotador
- Agentes
- Habilidades
- Rutinas
- Mis tareas
- Notion Marketplace
- Papelera

Al pasar el mouse por cada página de la barra lateral aparecen:

- "Cambiar ícono de página";
- "Agregar una página dentro";
- "Eliminar, duplicar y más…".

El botón "Nueva página" despliega cuatro opciones: **Página**, **Chat**, **Anotador** y **Base de datos**.

La barra superior de una página muestra, de izquierda a derecha:

- **A la izquierda:** el título y el estado de acceso ("Privada", con un desplegable).
- **A la derecha:**
  - "Última edición hace …";
  - **Compartir**;
  - "Copiar enlace";
  - "Favoritos";
  - **Acciones** (`···`).

Si una página está en otro idioma, aparece un botón "Traducir al Español".

## Página nueva

- **La página vacía:** muestra el título "Nueva página" en gris y, abajo, "Elige una opción" con cuatro botones: **Comenzar a transcribir**, **Preguntar a la IA**, **Base de datos** y **Formulario**, más un `···` ([captura](capturas/app-02-cuerpo-vacio.png)). Debajo de "Comenzar a transcribir" aparece el aviso "Obtén el consentimiento de los demás antes de transcribir".
- **El cuerpo vacío:** el bloque muestra "Presiona / para insertar bloques".
- **El menú `/`:** al abrirlo, el campo dice "/Escribe aquí para buscar".

## El menú `/` completo

Esta es la lista completa, en el orden en que aparece al recorrerlo ([captura del inicio](capturas/app-03-menu-barra.png), [captura del medio](capturas/app-03-menu-barra-4.png)). Al lado de cada opción figura su atajo, si tiene.

| Sección                          | Opciones                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sugerencias                      | Anotador, HTML (con la etiqueta "Nuevo")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Bloques básicos                  | Texto, Encabezado 1 a 4 (`#` a `####`), Lista con viñetas (`-`), Lista numerada (`1.`), Lista de tareas (`[]`), Lista desplegable (`>`), Página, Destacado, Cita (`"`), Tabla, Divisor (`---`), Enlace a una página                                                                                                                                                                                                                                                                                                       |
| Contenido multimedia             | Imagen, Video, Audio, Código (` ``` `), Archivo, Marcador web                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Base de datos                    | Vista de tabla, de tablero, de galería, de lista, de feed, del panel de control, personalizada, de calendario, de cronograma y de mapa; gráficos de barras verticales, de barras horizontales, de línea, de anillo y numérico; Formulario; Base de datos: integrada; Base de datos: página completa; Vista vinculada de la fuente de datos                                                                                                                                                                                |
| Bloques avanzados                | Índice, Ecuación en bloque, Botón, Página personalizada, Bloque personalizado, Ruta de navegación, Pestañas, Bloque sincronizado, Encabezado desplegable 1 a 4, 2 a 5 columnas, Código: Mermaid, Bloque de IA                                                                                                                                                                                                                                                                                                             |
| Elementos integrados             | Mencionar a una persona, Menciona una página o una fuente de datos, Fecha o recordatorio, Emoji, Ecuación en formato lineal                                                                                                                                                                                                                                                                                                                                                                                               |
| Inserciones                      | Insertar (genérico) y 46 servicios: Google Drive, Tweet, GitHub Gist, Google Maps, Figma, Abstract, Invision, Mixpanel, Framer, Whimsical, Miro, Sketch, Excalidraw, PDF, Loom, Typeform, CodePen, Replit, Hex, Deepnote, Slack, Trello, Pitch, OneDrive, Dropbox, Amplitude, Claap, Box, Linear, Lucidchart, Lucidspark, Eraser, ClickUp, Plus, Dovetail, Streak Share, Shortcut, SendOwl, Amplitude - EU, Zendesk, Google Contacts, Discord, Microsoft Contacts, PagerDuty, Asana, GitLab, Zoom, Adobe XD, Jira, GitHub |
| Importación                      | CSV, Texto y Markdown, Confluence, Google Docs, Dropbox Paper, Evernote, Workflowy, Word, Monday, Quip, ZIP                                                                                                                                                                                                                                                                                                                                                                                                               |
| Convertir en                     | Página en…                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Acciones                         | Copiar enlace, Duplicar, Mover a, Eliminar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| IA                               | Pregúntale a la IA, Generar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Color del texto y Color de fondo | Predeterminado, gris, marrón, naranja, amarillo, verde, azul, morado, rosa y rojo                                                                                                                                                                                                                                                                                                                                                                                                                                         |

Algunos detalles del menú:

- El menú se filtra a medida que escribís: con "integrada" quedan "Base de datos: integrada" y las menciones.
- Al pasar el mouse sobre una opción de vista se ve una vista previa con un ejemplo y una frase, por ejemplo: "Crea una vista de tablero Kanban de la base de datos".
- Abajo de todo está "Cerrar menú" (esc).

## Menú de acciones de la página (`···`)

El menú `···` ofrece estas opciones:

- Copiar enlace (⌘⌥L) y Copiar el contenido de la página.
- Duplicar (⌘D) y Mover a (⌘⇧P).
- Historial de versiones.
- **Notificaciones y estadísticas:** abre un panel lateral con dos pestañas. "Notificaciones" muestra quién editó qué y cuándo, con el valor anterior. "Estadísticas" muestra las vistas de la página.
- Apariencia y diseño.
- Usar con la IA.
- Sugerir ediciones.
- Notificarme.
- Comentarios.
- Bloquear página.
- Mover a la Papelera.
- **Más:** Traducir, Deshacer (⌘Z), Importar, Exportar, Convertir en wiki, Conexiones ("No hay conexiones") y Abrir en la app de Mac.
- Al pie: "Última edición", con el autor, la fecha y la cantidad de palabras.

**Apariencia y diseño:**

- **Estilo de fuente:** Por defecto, Serif o Mono, cada una con una muestra "Ag".
- **Apariencia:** Texto pequeño, Ancho completo e Índice.
- **Comentarios:** dos modos, "Debates de la página" y "Comentarios integrados".

## Compartir

El panel tiene dos pestañas, **Compartir** y **Publicar**, y el enlace "Más información sobre cómo compartir". La pestaña Compartir trae, de arriba abajo:

- **Invitar:** un campo para invitar personas.
- **Las personas con acceso:** cada una con su nivel de acceso; el dueño figura como "(Tú)" con "Acceso completo".
- **Acceso general:** por defecto, "Solo las personas invitadas".
- **Avanzado:** incluye "Controla el acceso de agentes en Avanzado".
- **Copiar enlace.**

## Bases de datos

Una base integrada nueva arranca así ([captura](capturas/app-06-base-nueva.png)):

- El título gris "Nueva base de datos".
- A la derecha del título, los botones "Abrir como página completa", "Configuración" (el ícono de deslizadores) y el botón azul **Nuevo** con un desplegable.
- La columna "Aa Nombre" y "+ Agregar propiedad".
- La fila "+ Nueva página".

Cuando la base tiene contenido, la barra de la vista suma los íconos Filtrar, Ordenar, Automatizaciones, Autocompletado con IA y Buscar.

### Tipos de propiedad

El menú de "Agregar propiedad" abre con un campo "Escribe el nombre de la propiedad..." ([captura](capturas/app-07-tipos-propiedad.png)). Debajo tiene tres grupos:

| Grupo                             | Opciones                                                                                                                                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Autocompletado con IA             | Resumir y Traducir, ambas con la etiqueta "Básico"                                                                                                                                                                                                         |
| Selecciona el tipo (con buscador) | Texto, Número, Seleccionar, Selección múltiple, Estado, Fecha, Personas, Archivos y multimedia, Casilla, URL, Teléfono, Correo electrónico, Relación, Rollup, Fórmula, Botón, ID, Lugar, Fecha de creación, Última edición, Creado por, Última edición por |
| De integraciones y habilidades    | Habilidades, Description, Files, Google Drive Archivo, Figma Archivo, PRs de GitHub, Zendesk Ticket                                                                                                                                                        |

### Configuración de la vista

El botón Configuración abre un panel con estas opciones:

- Diseño, Visibilidad de la propiedad, Filtrar, Ordenar, Agrupar, Color condicional y Copiar enlace a la vista.
- **Configuración de fuente de datos:** Origen, Editar propiedades, Automatizaciones, Autocompletado con IA, Convertir en, Ver páginas archivadas, Más configuraciones, Gestionar fuentes de datos y Bloquear base de datos.

**Diseño** ([captura](capturas/app-09-diseno-vista.png)) muestra una grilla con los 9 diseños: Tabla, Tablero, Cronograma, Calendario, Lista, Galería, Gráfico, Feed y Mapa. Debajo vienen las opciones del diseño elegido:

| Diseño  | Opciones                                                                                                                                                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tabla   | Mostrar título de fuente de datos, Mostrar líneas verticales, Mostrar el ícono de la página, Ajustar todo el contenido, Abrir páginas en (por defecto "Ventana lateral"), Límite de carga (por defecto 50)                                                                                 |
| Tablero | Mostrar título de fuente de datos, Mostrar el ícono de la página, Ajustar todo el contenido, Agrupar por, Columnas de color, Abrir páginas en, Límite de carga (por defecto 25), Vista previa de la tarjeta (En blanco), Tamaño de tarjeta (Mediano), Diseño de tarjeta (Compacto o Lista) |

El panel **Agrupar** de un tablero ([captura](capturas/app-14-tablero-agrupar.png)) tiene:

- **Agrupar por**, con la propiedad elegida.
- **Ordenar**, por ejemplo Alfabético.
- **Ocultar grupos vacíos.**
- **Grupos:** la lista de grupos con "Ocultar todo" (por ejemplo, "Sin Proyectos").

**Agregar una vista** ([captura](capturas/app-10-agregar-vista.png)) ofrece: Tabla, Tablero, Galería, Lista, Gráfico, Panel de control, Cronograma, Feed, Mapa, Calendario, Formulario, Personalizada y "Nueva fuente de datos".

### Relaciones

1. Al elegir "Relación", el menú busca entre las "Fuentes de datos existentes" de todo el espacio. Cada una aparece con la página donde vive.
2. Después aparece la configuración ([captura](capturas/app-13-relacion-config.png)), con "Relacionada con", **Límite** (por defecto "Sin límite") y el interruptor **Relación bidireccional**. Si se activa, aparece "Nombre de la propiedad relacionada".
3. Por último, "Agregar relación".

Con la relación bidireccional, la otra base recibe automáticamente una propiedad con el nombre de esta base: Proyectos ↔ Tareas. La relación se muestra con el ícono ↗.

### Fórmulas

Al elegir "Fórmula", la columna nueva aparece con el ícono Σ ([captura](capturas/app-15-formula-editor.png)). En la prueba no se llegó a abrir el editor de fórmulas.

## Microcopy y tono

- **Tratamiento:** "tú", con verbos en imperativo: "Escribe", "Presiona", "Elige", "Conecta tu calendario", "Obtén el consentimiento".
- **Mezcla de idiomas:** algunas etiquetas quedan en inglés dentro de la interfaz en español ("Description", "Files", "Rollup"). Otras quedan mal concordadas, como "Tú editó" en el panel de notificaciones.
- **Estados vacíos:** son una frase corta y una acción, por ejemplo "No hay conexiones" o "Sin Proyectos 0".
