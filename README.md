# kamayuq — clon de AFFiNE para aprendizaje

> **⚠️ Este repo NO va a producción.**
> Es un clon privado de [AFFiNE](https://github.com/toeverything/AFFiNE) para correr en local y aprender cómo está armado.
> El AFFiNE de producción (kamayuq.com.ar) se despliega desde `alphadev-infra` con la **imagen oficial** `ghcr.io/toeverything/affine`, nunca desde este código.

El README original de AFFiNE está en [README.affine.md](README.affine.md).

## Licencias

| Parte | Licencia |
|---|---|
| `packages/backend/` (server y native) y `packages/common/native/` | **AFFiNE Enterprise Edition (EE)**: ver [packages/backend/server/LICENSE](packages/backend/server/LICENSE) |
| Todo lo demás (blocksuite, frontend, common, tools…) | MIT ([LICENSE-MIT](LICENSE-MIT)), salvo `blocksuite/docs*` (MPL-2.0) |

La licencia EE permite copiar y modificar el código **solo para desarrollo y pruebas** sin suscripción. Por eso:

- El repo es **privado** y no se publica ni se distribuye.
- Los cambios en `packages/backend` son **solo para uso local**. La licencia dice que quedan como propiedad de AFFiNE.
- Cualquier uso en producción del backend requiere una suscripción EE.

Conviene separar en commits distintos los cambios del frontend (MIT) y los del backend (EE).

## Ramas y remotos

| | |
|---|---|
| `origin` | este repo (privado) |
| `upstream` | AFFiNE oficial, solo lectura |
| `main` | parte del tag `v0.27.4` (la misma versión que producción) más los cambios propios |

Para pasar a una versión nueva:

```bash
git fetch upstream --tags
git merge v0.X.Y        # resolver conflictos, sobre todo en README y dev.ts
```

## Levantarlo en local

Requisitos: Node 22 (`>=22.12 <23`), Rust ([rustup](https://rustup.rs)), Docker.

```bash
corepack enable && yarn install

# Postgres (pgvector), Redis, Mailpit y Manticore
cp .docker/dev/compose.yml.example .docker/dev/compose.yml
cp .docker/dev/.env.example .docker/dev/.env
docker compose -f .docker/dev/compose.yml up -d

# Módulos nativos (Rust)
yarn affine @affine/server-native build
yarn affine @affine/native build

# Backend
cp packages/backend/server/.env.example packages/backend/server/.env   # descomentar las variables
yarn affine server init      # migraciones (repetir cuando haya nuevas)
yarn affine server dev

# Frontend (otra terminal)
yarn dev
```

Guías originales: [docs/BUILDING.md](docs/BUILDING.md) y [docs/developing-server.md](docs/developing-server.md).

### Ajustes de esta máquina

En esta Mac otros proyectos ya usan los puertos 5432 (Postgres de xp360) y 8080 (Adminer de xp360), así que:

| | Puerto | Dónde se cambió |
|---|---|---|
| Frontend web | **8081** | `tools/cli/src/bundle-shared.ts` y `AFFINE_SERVER_EXTERNAL_URL` en `packages/backend/server/package.json` (versionado) |
| Postgres | **5433** | `.docker/dev/compose.yml` y `DATABASE_URL` en `packages/backend/server/.env` (locales, no se versionan) |
| Backend | 3010 | sin cambios |
| Mailpit (mails) | http://localhost:8025 | sin cambios |

Comandos que no se quedan esperando una respuesta por teclado:

```bash
# Migraciones: `yarn affine server init` usa `prisma migrate dev`, que puede quedarse esperando input
cd packages/backend/server && set -a && . ./.env && set +a
yarn prisma migrate deploy && yarn data-migration run
cd -

yarn affine server dev              # backend
yarn affine dev -p @affine/web      # frontend web (sin -p, pregunta qué app levantar)
```

Abrir http://localhost:8081.

`@affine/native` (el módulo de la app de escritorio) necesita `cmake`: `brew install cmake`. Para la versión web no hace falta.

### Usuarios de prueba

Los crea [`core/auth/dev.ts`](packages/backend/server/src/core/auth/dev.ts) al arrancar en modo dev:

| Email | Contraseña |
|---|---|
| `dev@affine.pro` | `dev` |
| `pro@affine.pro` | `pro` |
| `team@affine.pro` | `team` |

Los tres son administradores. El plan es el mismo para todos (ver abajo).

## Sin licencias ni pagos (plan único)

En la rama `sin-licencias` se borraron enteros los módulos que decidían el plan:

| Capa | Qué se borró |
|---|---|
| Backend | `plugins/license`, `plugins/payment` (Stripe, RevenueCat), `core/entitlement` y sus tests |
| Rust (`packages/backend/native`) | `license.rs` (llamadas a app.affine.pro), `entitlement.rs` (catálogo de planes y licencias firmadas), constantes `AFFINE_PRO_*` |
| API GraphQL | suscripciones, precios, checkout, facturas, licencias, `grant/revokeCommercialEntitlement` |
| Base de datos | tablas `entitlements`, `provider_subscriptions`, `invoices`, `payment_events`, `subscription_trial_usages`, `user_stripe_customers`, `licenses`, `installed_licenses` y la columna `source_entitlement_id` (migración `20261203000000_kamayuq_remove_payments_licenses`, escrita a mano) |
| Frontend | pantallas de Planes, Facturación (cuenta y workspace), Licencia, Uso de IA, `/subscribe`, `/upgrade-to-team`, `/upgrade-success`, vista previa de licencias en el admin |

En su lugar, el plan es un **valor fijo** que se edita en un solo archivo:

| | Plan | Límites ([`core/quota/plan.ts`](packages/backend/server/src/core/quota/plan.ts)) |
|---|---|---|
| Workspace | Team | 1.000.000 miembros, 1 PB, archivos de hasta 10 GB, historial de 365 días |
| Usuario | Pro | 1 PB, archivos de hasta 10 GB |
| IA | Ilimitada para todos | igual necesita un proveedor configurado |

En el frontend, `SubscriptionService` y `WorkspaceSubscriptionService` (`core/src/modules/cloud`) quedaron como **cáscaras**: misma interfaz, suscripción fija, sin consultar al server. Así no hubo que tocar los ~40 componentes que los usan.

**Ojo con `prisma migrate diff`/`migrate dev`:** AFFiNE tiene tablas que crea el módulo nativo (embeddings, runtime, anti-abuso de invitaciones) y que Prisma no conoce. Una migración generada automáticamente propone borrarlas. Las migraciones de kamayuq se escriben a mano.

Pendiente: la app iOS (`packages/frontend/apps/ios`) todavía referencia la API de pagos borrada; no se compila en este repo.

## Mapa del código

| Ruta | Qué es |
|---|---|
| `blocksuite/` | Editor: modelo de documentos sobre Yjs, bloques, modo pizarra (edgeless), widgets |
| `packages/common/` | Compartido: `infra` (framework de módulos), `nbstore` (almacenamiento local-first y sync), `graphql`, `auth`… |
| `packages/frontend/core` | Lógica de la app |
| `packages/frontend/apps/` | `web`, `electron`, `mobile`, `ios`, `android` |
| `packages/frontend/admin` | Panel `/admin` |
| `packages/backend/server` | Server NestJS: `core/` (auth, sync, doc, storage, permission, quota…) y `plugins/` (copilot, indexer, payment, license, oauth…) |
| `packages/backend/native` | Rust/NAPI: runtime de LLM, permisos, entitlements, licencias, parseo de documentos |

Flujo: el cliente edita documentos Yjs en local (IndexedDB/SQLite) → los sincroniza por websocket con el server → el server los fusiona (y-octo) y los guarda en Postgres; los adjuntos van a disco o S3.

## Dependencias externas a tener en cuenta

- **Paquetes de AFFiNE publicados aparte:** `@toeverything/theme`, `@toeverything/pdfium` y `pdf-viewer`, `@toeverything/mermaid-wasm`, el crate `y-octo` y `opus-codec` (git). `@blocksuite/icons` no tiene el código fuente público.
- **Servicios de AFFiNE:** `app.affine.pro` (solo licencias Team), `cdn.affine.pro` (fuentes para exportar a PDF, imágenes de templates y mails), `models.affine.pro` (modelos de imagen para fal).
- **Claves que no están en el repo:** `AFFINE_PRO_PUBLIC_KEY` y `AFFINE_PRO_LICENSE_AES_KEY` se inyectan al compilar las imágenes oficiales. Un build propio no puede validar licencias Team oficiales.
