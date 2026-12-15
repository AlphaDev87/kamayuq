# Solicitud de acceso con aprobación (#35)

El registro de kamayuq está cerrado. Una persona sin cuenta pide entrar a un espacio de trabajo y alguien con permiso la aprueba. Reemplaza el formulario de Chasqui (`/chasqui/acceso`) y la parte C de `brand.js`.

## Decisiones

- **Sin tope de miembros ni lista de espera.** El control es la aprobación; más adelante se pueden sumar reglas.
- **Cada espacio decide si recibe solicitudes** (`workspaces.enable_access_requests`, apagado por defecto). El formulario público lista solo esos espacios y la persona elige uno.
- **Aprueban** los admins del servidor (todas las solicitudes, desde el panel de admin) y los dueños y administradores de cada espacio (las de su espacio, desde su configuración). Permiso: `Workspace.Users.Manage`.
- **La cuenta se crea recién al aprobar.** Crearla antes dejaría entrar por enlace mágico y crear espacios propios, saltando el registro cerrado.

## Flujo

1. **Pedido** (`requestAccess`, público): nombre, correo, espacio y motivo opcional. Límite `strict` por IP y captcha si está configurado. Siempre contesta lo mismo, para que no se pueda averiguar quién tiene cuenta.
   - Si ya es miembro del espacio, le llega "Ya tienes acceso" (como mucho uno por hora) y no se crea solicitud.
   - Si ya hay una solicitud pendiente o aprobada para ese espacio y correo, no pasa nada.
   - Si no, se guarda (`pending`), le llega "Recibimos tu solicitud" y se avisa a quienes aprueban.
2. **Aprobación** (`approveAccessRequest`): se crea la cuenta (o se usa la que ya existe), la persona queda como miembro aceptado del espacio y le llega un enlace para elegir la contraseña, que dura `ACCESS_LINK_DAYS` (7 días; el de AFFiNE dura 30 minutos). Si ya tenía contraseña, el mail la invita a entrar y la solicitud queda completa.
3. **Primer ingreso**: al elegir la contraseña con ese enlace (`changePassword`), el servidor emite `user.password.setByToken`. Si la persona tiene una solicitud aprobada, su correo queda verificado (el enlace le llegó a ese correo) y la solicitud pasa a `completed`.
4. **Rechazo** (`declineAccessRequest`): le llega un aviso y no se crea cuenta.
5. **Reenvío** (`resendAccessRequest`): manda un enlace nuevo mientras la persona no eligió su contraseña.

Estados: `pending` → `approved` → `completed`, o `pending` → `declined`. Cada cambio se condiciona al estado anterior, así dos clics a la vez no aprueban dos veces.

## Piezas

- Tabla `access_requests` y columna `workspaces.enable_access_requests` (migración `20261216000000_kamayuq_access_requests`).
- `packages/backend/server/src/core/access-requests/`: servicio y resolver GraphQL.
- Mails en `packages/backend/server/src/mails/access/`: recibida, aviso a quienes aprueban, aprobada, rechazada y "ya tienes acceso".
- Operaciones del cliente en `packages/common/graphql/src/graphql/access-requests/`.
- Test: `__tests__/e2e/workspace/access-requests.spec.ts`.

## En el corte a producción (#37)

Migrar las solicitudes vivas de la tabla `solicitudes_acceso` de la base `chasqui` y prender `enable_access_requests` en el espacio de producción.
