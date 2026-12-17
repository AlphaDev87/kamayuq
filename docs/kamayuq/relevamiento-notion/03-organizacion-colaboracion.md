# Notion: organización del espacio, navegación y colaboración

Relevamiento hecho el 2026-12-17 sobre el centro de ayuda oficial (notion.com/help), las guías, el changelog (notion.com/releases) y algunas fuentes de terceros donde se indica. Lo que no se pudo confirmar en una fuente está marcado **(sin confirmar)**. Los precios no se tratan acá: los cubre otro relevamiento.

---

## 1. Estructura: espacios de trabajo, teamspaces y páginas

Fuentes: https://www.notion.com/help/intro-to-workspaces · https://www.notion.com/help/create-delete-and-switch-workspaces · https://www.notion.com/help/intro-to-teamspaces · https://www.notion.com/help/transfer-content-to-another-account

### 1.1 Espacio de trabajo (workspace)

- Todo pasa dentro de un workspace, que puede ser de una persona, de un equipo o de una empresa.
- **Los workspaces son silos totalmente separados**: no se puede enlazar contenido de un workspace a otro. Notion recomienda tener la menor cantidad posible y organizar con páginas de primer nivel.
- **Un plan pago cubre un solo workspace**, no la cuenta entera.
- **Varios workspaces por cuenta**: se crean desde el selector de workspace (`•••` → _Join or create workspace_ → _Create workspace_). Con mail corporativo, antes de crear te muestra la lista de workspaces a los que podés unirte automáticamente. No figura un tope de cantidad de workspaces **(sin confirmar)**.
- **Varias cuentas a la vez**: _Add another account_ deja varias cuentas logueadas a la vez, sin límite fijo (la ayuda avisa que con 10 o más puede andar más lento). Los tokens de login vencen a los 90 días y hay que volver a agregar las cuentas extra.
- **Cambiar de workspace**: tocando el nombre del workspace en la barra lateral. En escritorio: `ctrl`/`alt` + `shift` + número para ir a uno puntual, y `[` o `]` para el anterior o el siguiente (da la vuelta).
- **Unirse**: por invitación por mail de un admin, o automáticamente si el workspace tiene _Allowed email domains_ con tu dominio. Los dominios personales (gmail.com, outlook.com) y los educativos (nyu.edu) no permiten unirse automáticamente.
- **Salir**: _Settings → General → Danger zone → Leave workspace_. Perdés acceso al contenido (conviene exportar antes). Un admin te puede volver a agregar.
- **Eliminar el workspace**: _Settings → General → Danger zone_. Lo hace el propietario, hay que escribir el nombre del workspace para confirmar, es permanente y afecta a todos los miembros. Soporte tiene backups de los últimos 30 días.

### 1.2 Mover o duplicar páginas entre workspaces

- `•••` (o clic derecho) sobre una página de primer nivel → _Move to_ → se elige otro workspace de la misma cuenta (o de otra cuenta logueada) → _I understand, duplicate_.
- **En realidad duplica**: el contenido se copia al destino y el original queda donde estaba. Las subpáginas viajan con la página de primer nivel.
- Puede romperse: links, relaciones, permisos, historial de página, etc.
- Los bloques protegidos de algunas plantillas del Marketplace se duplican bien dentro del mismo workspace pero fallan al duplicarse a otro.
- En Enterprise existe _Disable moving pages to other workspaces_ (Settings → Security).

### 1.3 Teamspaces

Disponibles en Plus, Business y Enterprise (la sección de la barra lateral solo aparece en esos planes). Cada workspace tiene al menos un teamspace por defecto.

| Tipo                                       | Quién lo ve                     | Cómo se entra                                                                                                                          | Plan                  |
| ------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| **Abierto**                                | Todos los miembros              | Cualquiera se une y ve el contenido                                                                                                    | Plus+                 |
| **Cerrado**                                | Todos ven que existe            | Por invitación de un propietario o miembro del teamspace                                                                               | Plus+                 |
| **Privado**                                | Oculto para quien no es miembro | Solo lo invitan los miembros o propietarios                                                                                            | Business y Enterprise |
| **Por defecto** (_Make default teamspace_) | Todos                           | Se agrega automáticamente a todos los miembros, salvo los miembros restringidos; a los existentes al instante y a los nuevos al entrar | Plus+                 |

- Notion recomienda no tener más de 3 teamspaces por defecto, incluso en workspaces grandes.
- **Roles dentro del teamspace**: _propietario del teamspace_ (acceso total a todas las páginas por defecto y acceso a la configuración del teamspace) y _miembro_ (accede según lo que definan los propietarios y no ve la configuración). En Enterprise se pueden dar permisos personalizados por miembro o grupo, pero un grupo nunca puede tener menos acceso que el default del teamspace, solo más.
- **Miembros restringidos**: no se agregan automáticamente a los teamspaces por defecto (ni siquiera a los que ya existen). Hay que agregarlos a mano o por un grupo.
- **Crear**: con el `+` junto a "Teamspaces" en la barra lateral (nombre, descripción, ícono, tipo de acceso). Según la configuración del workspace, crear teamspaces puede estar limitado a los propietarios del workspace (_Settings → Teamspaces_).
- **Convertir una página en teamspace**: requiere acceso total a la página, que la página ya esté en un teamspace, que no sea una base de datos ni una página dentro de una base de datos, y ser propietario del teamspace o del workspace.
- **Configuración (solo propietarios del teamspace)**:
  - _General_: ícono, nombre y descripción; archivar.
  - _Members_: marcar como default; agregar o quitar miembros y grupos; cambiar roles.
  - _Permissions_: tipo de acceso; quién puede invitar en cerrados o privados (cualquier miembro o solo propietarios); quién puede editar la barra lateral del teamspace (cualquier miembro o solo propietarios).
  - _Security_: hereda la configuración del workspace. Solo un propietario del teamspace que además es propietario del workspace puede aflojarla. En todos los planes: permisos de invitación, edición de la barra lateral y link de invitación. Solo en Enterprise: deshabilitar publicación (Sites, formularios, links públicos), invitados y exportación.
- **Link de invitación al teamspace**: _Teamspace settings → Security → Invite Link_, y después _Add members → Copy invite link_.
- **Salir**: `•••` → _Leave teamspace_. **Archivar**: lo hacen los propietarios (`•••` → _Archive teamspace_) y lo saca de la barra lateral de todos. **Los teamspaces no se pueden eliminar, solo archivar.** Los restaura un propietario del workspace que además sea propietario del teamspace, desde _Settings → Teamspaces_.
- **Explorar**: la barra lateral muestra los teamspaces de los que sos miembro; con _••• More_ ves todos los del workspace.
- No está documentado qué pasa si se va el último propietario de un teamspace **(sin confirmar)**.

### 1.4 Páginas, subpáginas y páginas privadas

- Las páginas se anidan **sin límite de profundidad**. Las _breadcrumbs_ (migas de pan) arriba muestran la jerarquía y permiten saltar de nivel.
- **Mencionar una página con @ no la anida** (queda como un hipervínculo que se actualiza si cambia el título). El bloque _Link to page_, en cambio, **sí aparece en la barra lateral como subpágina** de la página donde está.
- **Privado**: solo vos. Arrastrar una página compartida a Privado le quita el acceso a todos los demás, pero solo a esa página: las subpáginas conservan sus permisos (ver §4.4).
- En un workspace personal las páginas nuevas son privadas por defecto. La organización de la barra lateral de un teamspace la ven todos los miembros, aunque cada uno puede expandir o contraer sin afectar a los demás.
- Al mover una página de primer nivel se mueven todas sus subpáginas. Si se mueve a otro workspace, cae en Privado.
- **Bloquear página** (`•••` → _Lock page_): queda de solo lectura para todos. Cualquiera con acceso total o de edición la desbloquea, con dos opciones: _Unlock for me_ (sigue bloqueada para los demás y aparece _Re-lock_) o _Unlock for everyone_. En bases de datos de página completa existe _Lock database_, que bloquea la estructura (vistas y propiedades) pero deja editar los datos. Según la documentación del MCP, una página bloqueada no se puede mandar a la papelera ([developers.notion.com](https://developers.notion.com/guides/mcp/tools-pages-reference)).
- **Archivar páginas** (Business y Enterprise, en beta): siguen accesibles y con los links andando, pero se ocultan de la búsqueda por defecto. Archivar una página archiva sus subpáginas. Se desarchiva desde el banner de arriba de la página.

---

## 2. Barra lateral (sidebar) y navegación

Fuentes: https://www.notion.com/help/navigate-with-the-sidebar · https://www.notion.com/help/intro-to-workspaces · https://www.notion.com/help/home-and-my-tasks · https://www.notion.com/releases/2026-02-18 · https://www.notion.com/releases/2026-03-26 · https://www.notion.com/help/workspace-settings

### 2.1 Modelo actual (rediseño 2026)

- **Library** (2026-02-18): vista de página completa con pestañas Teamspaces, Recents, Favorites, Private pages y Shared pages (y desde 2026-05-06 también Agents). La idea es que la barra lateral muestre solo lo de uso diario y que el resto quede en Library.
- **Barra lateral por pestañas** (Notion 3.4, 2026-03-26; al principio opcional): cuatro pestañas para páginas, chats de IA, reuniones y notificaciones. Cada pestaña tiene atajos (botones) y secciones, y se pueden mostrar, ocultar, reordenar, agregar, quitar o resetear. Notion o el workspace definen presets.
- **Presets de barra lateral (admins)**: _Settings → Sidebar_ define qué pestañas reciben automáticamente los miembros nuevos y cuáles pueden agregar ellos mismos.
- Desde 2026-08-14 aparece un _Developer Portal_ en la barra lateral ([releases](https://www.notion.com/releases)).

### 2.2 Elementos

| Elemento                          | Qué hace                                                                                                         | Detalles                                                                                                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Selector de workspace**         | Cambiar, crear o unirse a workspaces, agregar cuentas, cerrar sesión, abrir Settings                             | Lleva el nombre del workspace                                                                                                                             |
| **Search**                        | Ventana de búsqueda con páginas recientes                                                                        | `cmd/ctrl+K` o `cmd/ctrl+P` (ver §5)                                                                                                                      |
| **Home**                          | Páginas y tareas que requieren atención                                                                          | Secciones: Upcoming events, Recents, Favorites, Agents, Teamspaces, Shared, Private, Notion apps; abajo fijos My Tasks, Library, Marketplace, Help, Trash |
| **Inbox**                         | Notificaciones                                                                                                   | **Fijo arriba a la derecha; no se puede ocultar ni mover.** Badge rojo con los no leídos (ver §6)                                                         |
| **Menú "nuevo"** (junto al Inbox) | Crear página, chat de IA o nota de reunión                                                                       | Las páginas nuevas abren una vista previa y van a Privado salvo que elijas ubicación                                                                      |
| **Chats con Notion AI**           | Agentes personalizados (por uso reciente) e historial de chats (punto azul = respuesta sin leer)                 | Si la IA está apagada (Business/Enterprise), la pestaña se reemplaza por un botón _New_                                                                   |
| **Meetings**                      | Próximos eventos (unirse) e historial de notas de reunión                                                        |                                                                                                                                                           |
| **Library**                       | Explorar y administrar todo el contenido                                                                         |                                                                                                                                                           |
| **Settings**                      | Preferencias y configuración                                                                                     |                                                                                                                                                           |
| **Templates**                     | Selector de plantillas, "50+ trabajos"                                                                           |                                                                                                                                                           |
| **Marketplace**                   | Plantillas de la comunidad                                                                                       |                                                                                                                                                           |
| **Trash**                         | Papelera                                                                                                         | 30 días por defecto (ver §10)                                                                                                                             |
| **Import**                        | Ya no figura como ítem propio en la ayuda actual de la barra lateral; se entra por _Settings → Import_ o con `/` | Ver §9                                                                                                                                                    |
| **Updates**                       | Ya no es un ítem propio; las actualizaciones de páginas seguidas caen en el Inbox                                | (sin confirmar si queda en algún preset)                                                                                                                  |

### 2.3 Secciones de contenido

- **Favorites**: aparece con el primer favorito. Se marca con la ⭐ arriba de la página.
- **Teamspaces**: solo en planes pagos. Clic en el nombre para expandir o contraer. El `+` al pasar el mouse agrega páginas, salvo que el propietario haya deshabilitado la edición de la barra lateral.
- **Shared**: aparece cuando invitás a alguien a una página. Son páginas compartidas con personas puntuales, fuera de los teamspaces.
- **Private**: siempre presente.
- Opciones de Private y Shared (`•••`): orden manual o por última edición; cantidad visible (de 5 a todas); mover la sección arriba o abajo; _More_ abre un panel con búsqueda, orden, "mantener abierto" y página nueva.
- Las secciones se contraen haciendo clic en su encabezado y se reordenan.
- En las bases de datos anidadas, el toggle muestra sus vistas (con `•`), y las vistas se pueden fijar en la barra lateral.

### 2.4 Interacciones

- Arrastrar y soltar para reordenar; soltar una página sobre otra la anida (el destino se resalta en azul); arrastrarla afuera la desanida.
- `+` al pasar el mouse sobre una página crea una subpágina; `•••` ofrece Delete, Duplicate, Copy link, Rename y Move to.
- Mandar a la papelera: `•••` → _Move to Trash_, o arrastrar a Trash (se llevan las subpáginas y los ítems de bases de datos), o desde Library → _Remove from sidebar_.
- Mostrar u ocultar la barra lateral con `cmd/ctrl + \` o con los botones `<<`/`>>`. Se cambia el ancho arrastrando el borde derecho.
- _Reset_ de una pestaña restaura los valores por defecto sin tocar las páginas.
- Crear página: `cmd/ctrl + N` en escritorio, o el botón 📝 (en móvil, abajo).

---

## 3. Formas de abrir una página

Fuentes: https://www.notion.com/help/views-filters-and-sorts · https://www.notion.com/help/new-tabs-in-the-notion-desktop-app · https://www.notion.com/help/keyboard-shortcuts · https://www.notion.com/help/search

| Modo                             | Comportamiento                                                                                | Dónde se configura                                      |
| -------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Página completa**              | Abre la página ocupando todo el editor                                                        | Por defecto al navegar desde la barra lateral o un link |
| **Side peek** (vista lateral)    | Abre la página a la derecha y la vista de la base sigue usable a la izquierda                 | Default en las vistas Table, Board, List y Timeline     |
| **Center peek** (vista centrada) | Ventana modal enfocada en el centro                                                           | Default en las vistas Gallery y Calendar                |
| **Pestañas** (escritorio)        | `cmd/ctrl+T` abre una pestaña nueva; `cmd/ctrl+clic` abre un link en pestaña nueva            | Solo en la app de escritorio                            |
| **Ventana nueva**                | `cmd/ctrl+shift+N` abre una ventana; `option/alt+shift+clic` abre una página en ventana nueva | Escritorio                                              |

- El modo de apertura se configura por vista de base de datos (_Layout → Open pages in_) y **aplica a todos los que usan esa vista**. Desde un peek, `⤡` lleva a página completa.
- Los botones con el paso "Open page" también pueden abrir en página completa, side peek o center peek.
- En la búsqueda, `cmd/ctrl+clic` sobre un resultado abre pestaña nueva (web) o ventana nueva (escritorio).
- **Pestañas nuevas en escritorio** (app 7.44.0+): todas las pestañas de una ventana comparten una sola instancia de Notion, así que cambian más rápido, la barra lateral no se recarga, se conserva el scroll y la selección, y se usa menos memoria. **Cada ventana tiene un solo workspace**: un link a otro workspace abre otra ventana, y al actualizar, las ventanas mezcladas se separan en una por workspace. Los grupos de pestañas quedan dentro de una ventana. Se refresca la ventana entera, no una pestaña. El center peek tapa la barra de pestañas, y cambiar de pestaña cierra el center peek y los popups. No hay forma de volver a las pestañas viejas. En web y móvil no cambió nada.

---

## 4. Compartir y permisos

Fuentes: https://www.notion.com/help/sharing-and-permissions · https://www.notion.com/help/share-your-work · https://www.notion.com/help/add-members-admins-guests-and-groups · https://www.notion.com/help/whos-who-in-a-workspace · https://www.notion.com/help/create-and-manage-groups · https://www.notion.com/help/guides/who-should-be-a-workspace-member-who-should-be-a-guest · https://www.notion.com/help/guides/understanding-notions-sharing-settings

### 4.1 Roles del workspace

| Rol                                                 | Alcance                                                                                                                                                                                                                                                                  | Plan       | Asiento pago             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ------------------------ |
| **Propietario del workspace** (_Workspace owner_)   | Toda la configuración, facturación, seguridad, personas; elimina el workspace                                                                                                                                                                                            | Todos      | Sí                       |
| **Administrador de membresía** (_Membership admin_) | Agrega y quita miembros, invitados y grupos; no cambia la configuración ni elimina el workspace                                                                                                                                                                          | Enterprise | Sí (sin confirmar)       |
| **Miembro**                                         | Acceso a todo el workspace (según teamspaces y páginas), crea páginas privadas y teamspaces, usa conexiones                                                                                                                                                              | Todos      | Sí en planes pagos       |
| **Miembro restringido**                             | Solo lo que le compartan por teamspace, grupo o página; no crea teamspaces ni agrega conexiones; solo puede compartir con y mencionar a quienes comparten sus mismos teamspaces o páginas; el propietario puede impedirle crear páginas privadas (las existentes quedan) | Según plan | Sí, igual que un miembro |
| **Miembro temporal**                                | Como un miembro hasta la fecha de vencimiento (máximo un año); pensado para consultores del Marketplace; lo agrega un admin                                                                                                                                              | —          | No                       |
| **Invitado** (_Guest_)                              | Solo las páginas que le comparten (y sus subpáginas); necesita cuenta de Notion; no puede estar en grupos ni crear páginas privadas                                                                                                                                      | Todos      | No (gratis)              |
| **Propietario de la organización**                  | Administra varios workspaces, auditoría y roles de admin delegados                                                                                                                                                                                                       | Enterprise | —                        |

- **Mails del dominio de la organización siempre entran como miembros**, aunque les compartas una sola página. No cuentan como invitados.
- **Límite de invitados**: 10 en Free e ilimitados en Plus, Business y Enterprise (100 en el plan Education). Al bajar a Free con más de 10 invitados, los que sobran se eliminan.
- **Agregar personas**: por mail (_Settings → Members → Add members_, eligiendo rol); por link de invitación (quien lo abre entra como miembro pago; se apaga con un toggle); por dominio permitido (solo dominios que ya usan miembros actuales; se ofrece en el onboarding y se cobra por miembro en planes pagos); si no tenés permiso para invitar, podés _solicitar_ que agreguen a alguien.
- **Quitar**: lo hacen propietarios y admins de membresía. El acceso se corta al instante. Las páginas privadas quedan ocultas y vuelven si se reincorpora la misma cuenta (sin límite de tiempo). Si vuelve dentro de los 30 días, el propietario puede restaurar también las páginas compartidas, los grupos y los teamspaces.
- **Pasar de invitado a miembro**: _Settings → Members → Guests → upgrade_ (se cobra por miembro). En los planes que no son Enterprise hay sugerencias en _Members → Suggestions_.

### 4.2 Niveles de acceso a una página

| Acción                                                              | Acceso total | Puede editar | Puede editar contenido*               | Puede comentar | Puede ver |
| ------------------------------------------------------------------- | ------------ | ------------ | ------------------------------------- | -------------- | --------- |
| Ver                                                                 | Sí           | Sí           | Sí                                    | Sí             | Sí        |
| Comentar                                                            | Sí           | Sí           | Sí                                    | Sí             | No        |
| Editar contenido de la página                                       | Sí           | Sí           | Sí (páginas y propiedades de la base) | No             | No        |
| Cambiar estructura de la base (propiedades, vistas, filtros, orden) | Sí           | Sí           | **No**                                | No             | No        |
| Compartir / cambiar permisos                                        | **Sí**       | No           | No                                    | No             | No        |
| Ver historial de versiones                                          | Sí           | Sí           | (sin confirmar)                       | No             | No        |
| Ver analíticas de la página                                         | Sí           | Sí           | (sin confirmar)                       | No             | No        |
| Bloquear o desbloquear página                                       | Sí           | Sí           | (sin confirmar)                       | No             | No        |
| Exportar (invitados)                                                | Sí           | No           | No                                    | No             | No        |

\* _Can edit content_ existe solo para bases de datos.

- **Crear páginas sin poder editar** (Business y Enterprise, solo en bases de datos): a _Can comment_, _Can view_ o _No access_ se le suma el toggle _Can also create pages_, que da _Can comment and create_, _Can view and create_ o _Can only create_ (crea pero no ve ni edita lo existente).
- **Acceso por fila en bases de datos** (Business y Enterprise): reglas basadas en una propiedad _Person_ o _Created by_ de la base origen (no de una vista enlazada). Ejemplo: alguien con _Can comment_ en la base obtiene _Can edit_ solo en las tareas que tiene asignadas. Las reglas aplican a todas las vistas y vistas enlazadas, y cada _data source_ puede tener las suyas.

### 4.3 Acceso general y links

| Opción                          | Efecto                                                                                                                                                                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Only people invited**         | Solo vos y quienes invites                                                                                                                                                                                                                 |
| **Everyone at {workspace}**     | Todos los miembros (no los restringidos), con el nivel que elijas. Accesible por búsqueda o link. _Hide in search_ la oculta de la búsqueda para quien no tiene el link ni la visitó                                                       |
| **Anyone on the web with link** | Cualquiera con el link, incluso sin cuenta, puede verla. **Para comentar o editar hay que estar logueado.** Se puede poner vencimiento al link (_Link expires_: hora o fecha). En qué plan está disponible el vencimiento: (sin confirmar) |

- _Copy link_: cada página tiene una URL única. **El link por sí solo no da acceso**: solo entra quien ya tiene permiso.
- Una página con "Anyone with link" puede quedar alcanzable igual sin el link si está mencionada o enlazada desde una página compartida más ampliamente, si tiene una relación bidireccional con una, o si está anidada dentro de una.
- Enterprise: _Settings → Security → Disable publishing sites, forms and public links_.

### 4.4 Herencia y cómo se rompe

- Las subpáginas heredan los permisos del padre. Para cambiarlos se edita la subpágina.
- Los propietarios de un teamspace definen los permisos por defecto de las páginas nuevas del teamspace. Si después los cambian, las páginas existentes hay que ajustarlas una por una.
- **Cambiar el acceso de una página respecto de su padre o teamspace la desvincula** (_unlink_). Notion muestra un diálogo: _Cancel_ mantiene el vínculo y _Change and unlink_ lo rompe. Desde ese momento la página conserva su propia configuración y no recibe los cambios del padre: **quien se invite después al padre no tendrá acceso a la página desvinculada.** El menú Share muestra un aviso arriba, y los admins pueden restaurar la herencia.
- **Prevalece el acceso más amplio**: si alguien tiene acceso total a nivel workspace, eso pisa un permiso más bajo a nivel página.
- Mover una página compartida a Privado quita el acceso a los demás solo en esa página; las subpáginas conservan sus permisos.
- Dejar de compartir: arrastrarla a Privado, o en Share → dropdown junto a la persona, grupo o workspace → _Remove_.

### 4.5 Solicitudes de acceso

- **Pedir acceso a una página**: quien llega con _No access_ puede solicitarlo, y se notifica a los creadores o editores.
- **Pedir acceso de edición**: Share → dropdown junto a tu permiso → _Request edit access_. El creador acepta o ignora (puede hacer falta refrescar).
- **Solicitudes de no miembros**: activadas por defecto en todos los planes menos Enterprise. Plus y Business las pueden apagar; Free no.
- Plus y superiores: toggles para que los miembros pidan agregar miembros, para que los usuarios pidan unirse y para que los invitados pidan ser miembros.
- Enterprise: los propietarios eligen si los miembros invitan invitados directamente o solo lo solicitan, y aprueban por página y por invitado. Si el propietario bloqueó invitar invitados a páginas, quien es invitado entra automáticamente como miembro.
- Una invitación a un invitado falla si el dominio no está permitido, si el workspace o el teamspace bloquea invitados, o si se llegó al límite de invitados.

### 4.6 Grupos (grupos de permisos)

- Se crean en _Settings → Members → Groups_. Los propietarios del workspace y los admins de membresía administran todos los grupos. El creador queda como propietario del grupo (puede renombrarlo, gestionar membresía y propietarios).
- Si el workspace lo permite, cualquier miembro crea grupos. En Enterprise se puede limitar a propietarios y admins.
- **Solo miembros** (incluidos los restringidos); los invitados no pueden estar en grupos.
- Usos: compartir páginas con un grupo, agregarlo a teamspaces y _Create teamspace from group_. Al compartir con un grupo en una propiedad Person, por defecto se notifica a las personas nombradas directamente pero no a los miembros del grupo (configurable).
- Enterprise: SCIM y Admin API para administrar grupos (si el grupo lo maneja SCIM, la API devuelve 409).

---

## 5. Búsqueda

Fuentes: https://www.notion.com/help/search · https://www.notion.com/help/enterprise-search · https://www.notion.com/help/notion-ai-connectors

### 5.1 Búsqueda rápida

- `cmd/ctrl+P`, o `cmd/ctrl+K` si el cursor no está en un bloque. `cmd/ctrl+F` busca dentro de la página.
- Al abrirla muestra las páginas visitadas hace poco, con timestamp (no se pueden personalizar).
- Comillas para buscar la frase exacta. Escribir "home" o "settings" lleva a esas áreas.
- `cmd/ctrl+clic` abre en pestaña o ventana nueva; `cmd+L` o `cmd+shift+C` copia el link del resultado.

### 5.2 Filtros y orden

| Filtro     | Detalle                                               |
| ---------- | ----------------------------------------------------- |
| Title only | Solo títulos                                          |
| Created by | Por miembro                                           |
| Teamspace  | Solo en Plus, Business y Enterprise                   |
| In         | Limita a ciertas páginas y sus subpáginas             |
| Date       | Today, Last 7 days, Last 30 days, rango personalizado |

- Orden: _Best matches_ (por defecto: relevancia, edición reciente, coincidencia en el título), _Last edited_ o _Created_ (ascendente o descendente).
- **No indexa**: menciones @ de personas o páginas (las fechas @ sí), comentarios y discusiones, ni los valores de propiedades select o multi-select en la búsqueda global. La búsqueda dentro de una base sí encuentra los valores de las propiedades.
- Las páginas verificadas aparecen con un tilde azul en los resultados. En offline aparecen primero las páginas disponibles y las demás en gris.
- Soporta CJK (todavía en mejora).

### 5.3 Búsqueda con IA y conectada

- _Search all sources with AI_, debajo de la barra de búsqueda, abre una página de resultados filtrable por fuente, título y autor. También desde el módulo de IA en Home.
- **Enterprise Search** (Business y Enterprise, parte de Notion AI): busca en el workspace, en las apps conectadas y en la web. Siempre cita las fuentes y se puede elegir modelo (GPT, Claude, Gemini).
- **AI Connectors**: Slack, Google Drive, Jira (beta), Salesforce, Gmail, Microsoft Teams, SharePoint, OneDrive y GitHub, según la fuente. Indexan respetando los permisos del usuario. Con Slack, el agente además puede publicar, responder y reaccionar en nombre del usuario.
- **Command Search** (solo escritorio): buscar o preguntarle a la IA desde fuera de la app (atajo global, barra de menú en Mac o barra de tareas en Windows). Viene activado y se apaga en _Preferences_.

---

## 6. Notificaciones

Fuentes: https://www.notion.com/help/updates-and-notifications · https://www.notion.com/help/notification-settings · https://www.notion.com/help/reminders · https://www.notion.com/help/comments-mentions-and-reminders · https://www.notion.com/help/collaborate-within-a-workspace

### 6.1 Qué notifica

- Menciones @, respuestas a tus comentarios y comentarios en páginas configuradas en "All comments".
- Que te agreguen a una propiedad _Person_.
- Recordatorios propios o que otro te puso.
- Invitaciones a páginas.
- Cambios en páginas seguidas y acciones de automatizaciones.
- Si mencionás a alguien en una página a la que no tiene acceso (por ejemplo, una privada), **no recibe notificación**.
- **No te notifica si estás mirando la página donde ocurrió.**

### 6.2 Configuración por página ("seguir")

| Tipo de página          | Opciones de `••• → Notify me`                                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Página común            | All comments · Replies and @mentions                                                                                                          |
| Página de base de datos | All updates (comentarios y cambios de propiedades) · Important updates (comentarios + status, assignee, fecha límite) · Replies and @mentions |

- En la propiedad Person: _Edit property → Notifications_ → _Users and groups_, _Users only_ o _None_.
- Las notificaciones por propiedad Person no se pueden desuscribir (solo filtrar en el Inbox).

### 6.3 Inbox

- Filtros por estado (Unread and read, Unread only, Archived, All workspace updates) y por tipo (Access, Discussions, Mentions, Automations & runs, Updates, Workspace). **Los filtros ocultan pero no silencian**, y se guardan entre sesiones.
- Acciones: marcar como leído o no leído, archivar, agrupar por página, responder en el hilo. En bloque: _Mark all as read_, _Archive all_, _Archive read_. Desde una notificación se puede cambiar la configuración de esa página.
- El agente de Notion puede agrupar, resumir y archivar notificaciones si se le pide.
- Móvil: gestos de swipe (leer, responder, archivar, configurar), mantener apretado para reaccionar con emoji; no tiene el filtro por tipo.

### 6.4 Canales y tiempos

| Canal                   | Regla                                                                                                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Badge del Inbox         | Siempre                                                                                                                                                                                                                                                              |
| Push de escritorio      | Unos 10 s después de una mención; requiere la app instalada y abierta                                                                                                                                                                                                |
| Push móvil              | Si no viste la mención en 5 minutos o si Notion no está abierto                                                                                                                                                                                                      |
| Email                   | Si no estás activo en la app, o si el push móvil está apagado y no la viste en 5 min. _Always send email notifications_ manda siempre. Hay mails de actividad del workspace, de actualizaciones de páginas, digests del workspace y páginas sugeridas o en tendencia |
| Slack / Microsoft Teams | Se conectan en _Settings → Notifications → Connected apps_ (Teams con un código de 6 dígitos en el bot)                                                                                                                                                              |

- Si Notion está abierto en algún dispositivo, los recordatorios no generan push ni email, solo el badge (salvo con _Always send_).
- No se puede configurar sonido ni vibración.
- Frecuencia exacta de los digests: (sin confirmar).

### 6.5 Recordatorios y menciones

- `@remind mañana`, `@remind 7pm`, `@remind miércoles 1pm` crean un tag azul; al hacer clic se edita la fecha, la anticipación (por ejemplo, 30 min antes), el formato y la zona horaria.
- Recordatorio para otra persona: mencionarla en el mismo bloque (en páginas, no en bases de datos). En bases de datos, sobre una propiedad Date.
- Las fechas @ (`@today`, `@tomorrow`) se convierten en fechas fijas a medida que pasa el tiempo.
- Comandos: `/mention`, `/date`, `/reminder`.

---

## 7. Wikis, verificación y propietarios de página

Fuente: https://www.notion.com/help/wikis-and-verified-pages

- **Convertir en wiki**: solo páginas comunes (no bases de datos), con acceso total. `•••` → _More_ → _Turn into wiki_; se revierte con _Undo wiki_.
- La wiki trae tres vistas: _Home_ (personalizable con bloques), _All pages_ y _Pages I own_; se pueden agregar calendario, timeline o lista. El _Home_ de la wiki tiene un menú de diseño reducido (sin ancho completo, índice ni personalización de layout).
- **Propietario (Owner)**: quien crea una página dentro de una wiki es su propietario por defecto, y se puede cambiar.
- **Verificación**: requiere al menos un propietario. Se verifica hasta una fecha o indefinidamente. Al vencer, el propietario recibe aviso en el Inbox y por email. Se muestra un tilde azul en las menciones y en la búsqueda.
  - En páginas de wiki: la sección _Verification_ arriba de la página (si sos el propietario).
  - En páginas sueltas (Business y Enterprise): con _Can edit_ o acceso total, pasando el mouse por el título → _Verify_.
  - En páginas de base de datos (Business y Enterprise): propiedad _Verification_, que agrega una propiedad _Owner_. En la base se configura el límite de propietarios (uno o sin límite) y el default (el creador o nadie).
- _Settings → Verified pages_: lista para buscar y filtrar por propietario o teamspace.
- Plazos predefinidos de verificación y efecto en el ranking de búsqueda: (sin confirmar).

---

## 8. Plantillas y Marketplace

Fuentes: https://www.notion.com/help/start-with-a-template · https://www.notion.com/help/duplicate-public-pages · https://www.notion.com/help/selling-on-marketplace · https://www.notion.com/help/template-gallery-guidelines-and-terms

- **Plantillas de inicio**: un usuario nuevo ve plantillas en la barra lateral elegidas según sus respuestas del onboarding. Se borran desde `•••`.
- **Templates** (barra lateral): selector con contenido inicial para más de 50 tipos de trabajo.
- **Marketplace**: miles de plantillas de la comunidad. Las gratuitas tienen botón _Add_ y las pagas _Buy for {precio}_. También se ofrecen servicios de consultores.
- **Plantillas propias**: (a) una página "molde" que se duplica con `•••` → _Duplicate_; (b) _template buttons_ (botones que duplican bloques); (c) plantillas de base de datos (propiedades y contenido precargados para entradas nuevas).
- **Duplicar una página pública**: botón _Duplicate_ arriba a la derecha (logueado, en el navegador), se elige el workspace de destino y la copia cae en Privado con todas sus subpáginas. Algunos bloques pueden quedar en _No access_. El autor puede apagarlo con _Duplicate as template_ (Share → Publish → Site customization → Header).
- **Vender en el Marketplace**: perfil de creador separado del perfil de Notion; lista de espera y aprobación (puede tardar meses); cobros vía Stripe (también se permite linkear pasarelas externas); Notion es el _merchant of record_; comisión de 8 % + USD 0,40 por transacción (+1 % de cambio fuera de EE. UU.); pagos quincenales los jueves con un mínimo de USD 20 y retención de 14 días. Si una plantilla es paga, la URL del Site redirige al checkout. Hay webhooks para vendedores verificados. Hay localización de plantillas.

---

## 9. Importar y exportar

Fuentes: https://www.notion.com/help/import-data-into-notion · https://www.notion.com/help/import-from-confluence · https://www.notion.com/help/asana · https://www.notion.com/help/export-your-content · https://www.notion.com/help/guides/migrating-to-notion-for-project-management

### 9.1 Importar

- Solo en escritorio y web (no en móvil). Desde _Settings → Import_ o con `/` en una página.
- Los archivos importados cuentan para el almacenamiento (Free: 512 MB; si no entra, importa lo que puede y lista lo que se salteó). Los bloques no cuentan.

| Origen              | Cómo queda                                                                                                                                          | Límites y lo que se pierde                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evernote            | Libretas → páginas; notas → base de datos tipo lista                                                                                                | ~5.000 notas; no soporta Teams, China ni Business; sin barra de progreso                                                                                             |
| Trello              | Tableros → bases; listas → grupos; tarjetas → ítems                                                                                                 | ~5.000 tarjetas por tablero; hasta 10 tableros a la vez; se pierden Power-Ups, automatizaciones y permisos                                                           |
| Asana               | Proyectos, tareas, subtareas, secciones, responsables, fechas, comentarios, adjuntos                                                                | ~14k tareas; ~100–120 adjuntos por día; se pierden automatizaciones, dependencias y algunos campos; importación única, sin sincronización                            |
| Confluence          | Tres vías: ZIP (parcial, hasta 5 GB o 15 GB a pedido), API (workspace entero, hasta 30 GB, conserva comentarios y mapeo de usuarios) o por URL o ID | ~50k páginas; hasta 10 espacios a la vez (Business y Enterprise); no se migran permisos (queda privado para quien importa), la mayoría de las macros ni el historial |
| Monday.com, Granola | Importadores propios                                                                                                                                | Detalle (sin confirmar)                                                                                                                                              |
| Jira                | Sin importador; solo base sincronizada (_synced database_)                                                                                          |                                                                                                                                                                      |
| Google Docs         | Un doc → una página; requiere conectar la cuenta de Google                                                                                          | Se pierden sugerencias, comentarios, colores, encabezados y pies                                                                                                     |
| Quip                | Página por página (MD o HTML)                                                                                                                       | Se pierden comentarios, permisos e historial                                                                                                                         |
| Dropbox Paper       | Exportar a .docx e importar como Word                                                                                                               |                                                                                                                                                                      |
| Hackpad / WorkFlowy | Markdown / texto                                                                                                                                    |                                                                                                                                                                      |
| Word (.docx)        | Texto, títulos, listas, imágenes, tablas                                                                                                            | Se pierden comentarios, control de cambios, SmartArt; tablas con celdas combinadas pueden romperse                                                                   |
| Excel               | Exportar a CSV                                                                                                                                      |                                                                                                                                                                      |
| CSV                 | Base nueva (filas → ítems, columnas → propiedades) o fusión con una existente                                                                       | No crea fórmulas, rollups ni relaciones (salvo al fusionar); solo agrega filas, no actualiza                                                                         |
| Texto / Markdown    | Varios archivos                                                                                                                                     | ~120 importaciones cada 12 h                                                                                                                                         |
| HTML                | Uno o varios, con los assets en la misma carpeta                                                                                                    | H4 y menores pasan a H3; ~120 cada 12 h                                                                                                                              |
| PDF                 | Texto buscable                                                                                                                                      | El formato se degrada; los escaneados necesitan OCR antes                                                                                                            |
| ZIP                 | DOCX, CSV, TXT, MD, HTML, XLSX, TSV, ODS, EPUB, OPML                                                                                                | Hasta 5 GB; más de ~10.000 archivos puede fallar; los archivos ocultos (.DS_Store) traen problemas                                                                   |

Tamaño por archivo: Free 5 MB (PDF 5 MB); planes pagos 50 MB (PDF 20 MB).

### 9.2 Exportar

| Formato        | Detalle                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF            | Cualquier página o base; opciones de incluir contenido (con o sin archivos), tamaño de página y escala; si falla, exporta HTML; con subpáginas solo en Business y Enterprise (ZIP por mail) |
| HTML           | ZIP; puede incluir comentarios (resueltos y no resueltos)                                                                                                                                   |
| Markdown & CSV | Las páginas van a MD, las bases de página completa a CSV más un MD por subpágina; los callouts salen como HTML                                                                              |

- _Include subpages_ (archivos separados, con assets en carpetas) y _Create folders for subpages_ (sacarlo evita el límite de 260 caracteres de ruta en Windows).
- Solo se exporta la vista actual o la vista por defecto de una base; las vistas de formulario no se exportan.
- **Exportar todo el workspace**: _Settings → General → Export all workspace content_, solo propietarios, en escritorio o web. Incluye HTML, MD, CSV y archivos (PDF en Business y Enterprise). Incluye **todos los teamspaces, incluso privados a los que no pertenece el propietario**, y no se puede excluir uno. Las páginas privadas de otros no se incluyen (si sos el único miembro activo aparece _Include private pages_). El link llega por mail y vence en 7 días; el proceso puede tardar hasta 30 horas. Reimportar el export no reconstruye el workspace.
- Exportar miembros a CSV (Business y Enterprise). En Enterprise, exportar teamspaces puntuales vía Admin API.
- _Disable export_ (Enterprise) a nivel workspace o teamspace. El de teamspace bloquea solo exports de páginas sueltas, no el export total. Los invitados necesitan acceso total para ver la opción de exportar.
- Imprimir: desde el navegador; en escritorio no hay impresión directa (exportar a PDF primero).

---

## 10. Historial, analíticas, actividad y papelera

Fuentes: https://www.notion.com/help/duplicate-delete-and-restore-content · https://www.notion.com/help/page-analytics · https://www.notion.com/help/workspace-analytics · https://www.notion.com/help/audit-log

### 10.1 Historial de versiones

| Plan       | Retención |
| ---------- | --------- |
| Free       | 7 días    |
| Plus       | 30 días   |
| Business   | 90 días   |
| Enterprise | Ilimitada |

- Requiere al menos _Can edit_.
- Hace snapshots cada 10 minutos de edición activa y 2 minutos después de la última edición.
- Se puede restaurar la versión entera o copiar bloques puntuales.
- Restaurar una base de datos recupera páginas y propiedades **pero no el texto dentro de cada página** (hay que restaurarlas una por una). Puede cambiar vistas, y las reglas de acceso por columna quedan como están.
- La comparación detallada no está disponible en móvil.
- Propiedades borradas de una base: _Edit properties → Deleted properties_ (si se borran desde ahí, es irreversible).

### 10.2 Analíticas de página

- `•••` → _Updates & analytics_ → pestaña Analytics. **Solo propietarios y editores.** Muestra vistas totales y únicas por día (al pasar el mouse por el gráfico) y quién creó, editó o vio la página y cuándo.
- La pestaña _Updates_ de ese mismo panel muestra los cambios de la página **(sin confirmar el detalle)**.
- Opt-out: global (_Preferences → Privacy → Show my view history → Don't record_) o por página.
- El propietario del workspace puede apagar _Save and display page view analytics_.

### 10.3 Analíticas del workspace (solo Enterprise)

- Pestañas Members, Content, AI y Search (los que no son propietarios ven solo Content y solo de las páginas a las que tienen acceso). Cubre 365 días (el gráfico de miembros, 90), con datos desde el alta en Enterprise. Exporta a CSV.
- Definiciones: una _edición_ son todos los cambios de un usuario en una página dentro de una ventana de 1 minuto; la _vista_ incluye las anónimas de páginas públicas; un visitante sin cookies cuenta como único en cada visita; las búsquedas solo aparecen si las hizo más de un usuario y más de una vez.

### 10.4 Auditoría (Enterprise)

- Solo propietarios de la organización. Retención de 365 días, CSV. Filtros por fecha, persona o agente, tipo de evento y teamspace. No registra contenido. SIEM por webhook (uno por workspace).

### 10.5 Papelera y restauración

- Etapas: **In Trash** (restaurable, 30 días por defecto) → **Deleted** (otros 30 días por defecto, recuperable vía soporte) → **Permanently deleted** (irrecuperable, ni para propietarios).
- En Enterprise se personalizan ambos plazos.
- En la papelera: buscar, filtrar por _Last edited by_, _In_ o _Teamspace_, restaurar o borrar definitivamente. Una página en la papelera no se puede editar. **No hay "vaciar papelera"**: se borra de a una o se espera la eliminación automática.
- Quién puede restaurar de la papelera: (sin confirmar; presumiblemente quien tenía acceso a la página).
- Soporte tiene backups de los últimos 30 días para páginas, workspaces o cuentas borradas por error.
- Borrar archivos libera espacio recién después del chequeo diario.

---

## 11. Apps, offline, Calendar y Mail

Fuentes: https://www.notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know · https://www.notion.com/help/notion-for-desktop · https://www.notion.com/help/notion-for-mobile · https://www.notion.com/help/notion-for-web · https://www.notion.com/help/guides/getting-started-with-notion-calendar · https://www.notion.com/blog/introducing-notion-mail · https://www.notion.com/help/manage-email-and-calendar-settings

### 11.1 Diferencias entre plataformas

|                                                                                | Web                            | Escritorio (Mac/Windows)                                 | Móvil (iOS/Android)                                                 |
| ------------------------------------------------------------------------------ | ------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------- |
| Edición completa                                                               | Sí                             | Sí                                                       | Sí, con limitaciones                                                |
| Pestañas propias / varias ventanas                                             | Las del navegador              | Sí (una instancia por ventana, un workspace por ventana) | No                                                                  |
| Offline                                                                        | No documentado (sin confirmar) | Sí                                                       | Sí                                                                  |
| Command Search, notas de reunión con IA                                        | No                             | Sí (solo escritorio)                                     | No                                                                  |
| Push                                                                           | No                             | Sí                                                       | Sí, además de widgets de pantalla de inicio                         |
| Importar                                                                       | Sí                             | Sí                                                       | No                                                                  |
| Cambiar datos de la cuenta, salir o eliminar workspace, seguridad, facturación | Sí                             | Sí                                                       | No (salvo comprar una suscripción en workspaces de un solo miembro) |
| Selección múltiple de bloques, columnas                                        | Sí                             | Sí                                                       | No (las columnas se apilan); no hay hover, se usan `•••` y `+`      |

- Navegadores soportados: Safari, Chrome y Edge (no Internet Explorer). No hay app oficial para Linux.
- Existe una app móvil separada, _Notion Agents_, para chat y tareas de IA.

### 11.2 Modo offline

- En todos los planes se puede ver, editar y crear offline. **Business y Enterprise además descargan automáticamente las páginas recientes y favoritas.**
- `•••` → _Available offline_, con barra de progreso. Es **por dispositivo**. _Settings → Offline_ lista lo descargado (por vos o por Notion) y permite quitarlo; la descarga automática se puede apagar.
- Al descargar una base de datos se bajan **solo las primeras 50 filas**; el resto hay que bajarlo de a una. Las subpáginas también se marcan una por una.
- Offline no funcionan compartir ni cambiar permisos, ni embeds, formularios o botones.
- Sincronización: el texto se fusiona automáticamente con las ediciones de otros; los cambios que no son texto (por ejemplo, imágenes) pueden requerir revisión. Hay un indicador de estado de sincronización.
- En edición simultánea del mismo bloque online, se muestra el cambio más reciente. No hay bloqueo de contenido y no hay límite de colaboradores simultáneos.

### 11.3 Notion Calendar y Notion Mail (a grandes rasgos)

- **Notion Calendar** (ex Cron): gratuito; app separada para Mac, Windows, web y móvil. Se conecta con Google, iCloud y Outlook. Muestra como eventos los ítems de bases conectadas con fecha y hora, vincula eventos a páginas, bloquea horarios ocupados a partir de eventos personales, comparte disponibilidad y deja unirse a reuniones desde la barra de menú. En móvil: vista de 1 a 3 días, sin búsqueda ni snippets de agenda.
- **Notion Mail** (abril 2025): cliente de correo sobre Gmail; etiquetado automático con IA, vistas personalizadas, snippets, comandos `/` y bloques en los mails, `/schedule` con Calendar. Web y macOS; iOS anunciado.
- Desde abril de 2026, las cuentas de Mail y Calendar se conectan desde _Settings → Account → Mail & Calendar_ y se sincronizan entre las tres apps (solo en escritorio y web).

---

## 12. Onboarding y primer uso

Fuentes: https://app.notion.com/signup · https://www.notion.com/help/start-with-a-template · https://www.notion.com/help/add-members-admins-guests-and-groups · https://useronboarding.academy/onboarding-teardowns/notion · https://supademo.com/user-flow-examples/notion · https://theuxologist.com/case-studies/how-notion-encourages-onboarding-through-progressive-profiling

- Registro con mail (recomienda el mail de trabajo para que el equipo se sume fácil) y código enviado por mail. Según teardowns de terceros, **no pide contraseña** en el alta (la contraseña es opcional después y exige verificación en dos pasos).
- Flujo observado en 2026 (fuente de terceros, **sin confirmar en la ayuda oficial**): personalizar el perfil → "How do you want to use Notion?" (_For work_ / _For personal life_ / _For school_) → cómo conociste Notion → tipo de trabajo → qué querés lograr (selección múltiple, con _Skip_) → ofrecimiento de conectar Gmail y Google Calendar → invitar al equipo por mail. Termina en un workspace armado a medida con checklist de onboarding, plantillas sugeridas y una página inicial que puede generar la IA. Las versiones viejas preguntaban "How are you planning to use Notion" (Team / Personal / School).
- **Confirmado (oficial)**: las plantillas iniciales de la barra lateral se eligen según las respuestas del onboarding. Quien entra con un dominio permitido ve la opción de unirse al workspace existente durante el onboarding (y se le cobra como miembro). Con mail corporativo, al crear un workspace primero ve los que puede unirse.
- Espacios personales: la ayuda sugiere, para uso personal, separar por ejemplo un workspace personal, uno de estudio y uno de freelance (aunque recomienda en general tener pocos).

---

## 13. Configuración del espacio y de la cuenta

Fuentes: https://www.notion.com/help/workspace-settings · https://www.notion.com/help/account-settings · https://www.notion.com/help/change-your-language · https://www.notion.com/help/manage-your-notion-sites

### 13.1 Workspace (mayormente solo propietarios)

| Ajuste                                        | Dónde                       | Notas                                                                                                                                                                    |
| --------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Buscador de ajustes                           | Settings                    | Muestra solo lo que tu rol puede ver                                                                                                                                     |
| Nombre e ícono                                | General                     | Emoji o imagen                                                                                                                                                           |
| Dominios permitidos (_Trusted domain access_) | General                     | Solo dominios que ya usan miembros actuales                                                                                                                              |
| Exportar todo / exportar miembros             | General                     | Ver §9                                                                                                                                                                   |
| Analíticas de vistas                          | General                     | Toggle                                                                                                                                                                   |
| Eliminar workspace                            | General → Danger zone       | Escribir el nombre para confirmar                                                                                                                                        |
| Emoji personalizados                          | Emoji                       | Los propietarios pueden limitar la creación                                                                                                                              |
| Barra lateral por defecto                     | Sidebar                     | Presets para miembros nuevos                                                                                                                                             |
| Personas, grupos, invitados                   | Members / People            | Ver §4                                                                                                                                                                   |
| Teamspaces                                    | Teamspaces                  | Restringir quién crea, restaurar archivados                                                                                                                              |
| Seguridad                                     | Security                    | Plus+: solicitudes. Enterprise: publicación, mover a otros workspaces, export, invitados, miembros restringidos, páginas privadas restringidas, retención de la papelera |
| Identidad: verificar dominio, SAML SSO        | Identity                    | Business y Enterprise; SCIM en Enterprise                                                                                                                                |
| Sites / Public pages                          | Sites                       | Ver §14                                                                                                                                                                  |
| Páginas verificadas                           | Verified pages              | Ver §7                                                                                                                                                                   |
| Import                                        | Import                      | Ver §9                                                                                                                                                                   |
| Auditoría / Analytics                         | Audit log / Analytics       | Enterprise                                                                                                                                                               |
| Facturación y plan                            | (sin detalle, otra persona) | No se cambia desde móvil                                                                                                                                                 |

- **Idioma y zona horaria son por usuario, no por workspace**: _Settings → Preferences → Language & Time_ (idioma; zona horaria manual o automática; _Start week on Monday_; _Always show direction controls_ para RTL). En móvil el idioma sigue al del sistema. Idiomas: inglés (US y GB), japonés, francés, alemán, español (España y Latinoamérica), portugués (Brasil), chino simplificado y tradicional, neerlandés, noruego, sueco, danés, finés, coreano, vietnamita, tailandés, indonesio, árabe, hebreo e italiano.

### 13.2 Cuenta (preferencias personales)

- Perfil: foto, nombre, hasta 5 mails por cuenta (alias verificados que sirven para login, recibir comparticiones y menciones).
- Contraseña: mínimo 8 caracteres; obliga a configurar verificación en dos pasos, o la quita. También passkeys.
- Apariencia: sistema, claro u oscuro (`cmd/ctrl+shift+L`, aplica a todos los workspaces); alto contraste (por dispositivo, escritorio y web).
- Escritorio: abrir links en la app, al iniciar retomar donde estabas o abrir una página fija, Command Search, _New Tab Search_, beta de escritorio.
- Privacidad: historial de vistas y visibilidad del perfil para quien te invita por mail.
- Cerrar sesión en todos los dispositivos.

---

## 14. Publicar en la web (Notion Sites)

Fuentes: https://www.notion.com/help/public-pages-and-web-publishing · https://www.notion.com/help/manage-your-notion-sites · https://www.notion.com/help/edit-and-customize-your-notion-sites · https://www.notion.com/help/notion-sites-availability-and-pricing · https://www.notion.com/help/connect-a-custom-domain-with-notion-sites

- **Publicar**: Share → Publish → Publish → _View site_. El sitio se actualiza solo a medida que se edita la página. **Las subpáginas también se publican** (para ocultarlas hay que restringir sus permisos). Los visitantes pueden cambiar de vista en las bases de datos y abrir sus páginas.
- **Despublicar**: Share → Publish → Unpublish. **Ojo**: si el acceso general sigue en "Anyone on the web with link", la página sigue accesible por link. Publicar un Site y el link público son cosas separadas.
- Listado: _Settings → Public pages / Sites_ muestra los dominios, los Sites publicados (quién los publicó y cuándo) y los formularios y páginas públicos. El propietario puede restringir quién publica.

| Función                                               | Free | Planes pagos              |
| ----------------------------------------------------- | ---- | ------------------------- |
| Publicar Sites                                        | Sí   | Sí                        |
| Dominios `*.notion.site`                              | 1    | Hasta 5                   |
| Indexación en buscadores (_Discoverable on the web_)  | Sí   | Sí                        |
| Homepage del dominio                                  | No   | Sí                        |
| Slugs propios                                         | No   | Sí                        |
| Personalización (tema, header, SEO, favicon, preview) | No   | Sí                        |
| Google Analytics                                      | No   | Sí                        |
| Dominio propio                                        | No   | Add-on, hasta 25 dominios |
| Quitar "Built with Notion"                            | No   | Solo con dominio propio   |

- **Slugs**: letras, números y guiones, hasta 60 caracteres. Se configuran a mano por página (no se heredan). La homepage no lleva slug. **No se pueden reutilizar dentro del workspace, ni siquiera los de páginas borradas.**
- **SEO**: título y descripción para buscadores y previews, imagen de preview. La indexación puede tardar hasta 4 semanas.
- **Personalización** (Share → Publish → Site customization): tema (System, Light, Dark); favicon (el ícono de la página o una imagen, no funciona en Safari); header con breadcrumbs, búsqueda, marca de agua y navegación con links; _Duplicate as template_ (permite que el visitante copie el sitio a su workspace); _Embed this page_ (código para incrustar).
- **Dominio notion.site**: Notion puede reclamarlo en cualquier momento o si el workspace queda inactivo. Cambiar el nombre afecta a todos los Sites de ese dominio y rompe los links viejos. El dominio por defecto no se puede borrar, y para borrar un dominio primero hay que despublicar sus Sites.
- **Dominio propio**: lo configura el propietario en un plan pago. Requiere subdominio (www, careers…), un CNAME a `external.notion.site.` y un TXT `_notion-dcv.<subdominio>`; en Cloudflare, el proxy apagado. No se puede renombrar (hay que borrarlo y volver a crearlo). Borrado, sigue andando hasta el fin del ciclo de facturación. Notion no vende dominios.
- **No hay protección con contraseña** ("Unfortunately, not at the moment").
- Vencimiento de links del Site: Notion Academy lo menciona dentro del menú Publish (sin confirmar el plan).
- Enterprise: _Disable publishing sites, forms, and public links_ baja todos los sitios activos.

---

## Fuentes

**Centro de ayuda (notion.com/help)**

- https://www.notion.com/help/intro-to-workspaces
- https://www.notion.com/help/create-delete-and-switch-workspaces
- https://www.notion.com/help/transfer-content-to-another-account
- https://www.notion.com/help/intro-to-teamspaces
- https://www.notion.com/help/navigate-with-the-sidebar
- https://www.notion.com/help/home-and-my-tasks
- https://www.notion.com/help/views-filters-and-sorts
- https://www.notion.com/help/new-tabs-in-the-notion-desktop-app
- https://www.notion.com/help/keyboard-shortcuts
- https://www.notion.com/help/sharing-and-permissions
- https://www.notion.com/help/share-your-work
- https://www.notion.com/help/add-members-admins-guests-and-groups
- https://www.notion.com/help/whos-who-in-a-workspace
- https://www.notion.com/help/create-and-manage-groups
- https://www.notion.com/help/collaborate-within-a-workspace
- https://www.notion.com/help/search
- https://www.notion.com/help/enterprise-search
- https://www.notion.com/help/notion-ai-connectors
- https://www.notion.com/help/updates-and-notifications
- https://www.notion.com/help/notification-settings
- https://www.notion.com/help/reminders
- https://www.notion.com/help/comments-mentions-and-reminders
- https://www.notion.com/help/wikis-and-verified-pages
- https://www.notion.com/help/start-with-a-template
- https://www.notion.com/help/duplicate-public-pages
- https://www.notion.com/help/selling-on-marketplace
- https://www.notion.com/help/template-gallery-guidelines-and-terms
- https://www.notion.com/help/import-data-into-notion
- https://www.notion.com/help/import-from-confluence
- https://www.notion.com/help/asana
- https://www.notion.com/help/export-your-content
- https://www.notion.com/help/duplicate-delete-and-restore-content
- https://www.notion.com/help/page-analytics
- https://www.notion.com/help/workspace-analytics
- https://www.notion.com/help/audit-log
- https://www.notion.com/help/notion-for-desktop
- https://www.notion.com/help/notion-for-mobile
- https://www.notion.com/help/notion-for-web
- https://www.notion.com/help/manage-email-and-calendar-settings
- https://www.notion.com/help/workspace-settings
- https://www.notion.com/help/account-settings
- https://www.notion.com/help/change-your-language
- https://www.notion.com/help/public-pages-and-web-publishing
- https://www.notion.com/help/manage-your-notion-sites
- https://www.notion.com/help/edit-and-customize-your-notion-sites
- https://www.notion.com/help/notion-sites-availability-and-pricing
- https://www.notion.com/help/connect-a-custom-domain-with-notion-sites

**Guías (notion.com/help/guides)**

- https://www.notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know
- https://www.notion.com/help/guides/understanding-notions-sharing-settings
- https://www.notion.com/help/guides/who-should-be-a-workspace-member-who-should-be-a-guest
- https://www.notion.com/help/guides/getting-started-with-notion-calendar
- https://www.notion.com/help/guides/migrating-to-notion-for-project-management

**Changelog y blog**

- https://www.notion.com/releases
- https://www.notion.com/releases/2026-02-18 (Library)
- https://www.notion.com/releases/2026-03-26 (rediseño de la barra lateral, Notion 3.4)
- https://www.notion.com/releases/2026-05-06
- https://www.notion.com/blog/introducing-notion-mail

**Otras**

- https://developers.notion.com/guides/mcp/tools-pages-reference
- https://app.notion.com/signup
- https://useronboarding.academy/onboarding-teardowns/notion (tercero)
- https://supademo.com/user-flow-examples/notion (tercero)
- https://theuxologist.com/case-studies/how-notion-encourages-onboarding-through-progressive-profiling (tercero)
