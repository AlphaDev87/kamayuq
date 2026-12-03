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

| Email | Contraseña | Plan |
|---|---|---|
| `dev@affine.pro` | `dev` | AI |
| `pro@affine.pro` | `pro` | Pro + AI |
| `team@affine.pro` | `team` | Pro + AI + workspace **Team** (10 asientos) |

## Plan Team forzado

En kamayuq **todo workspace es Team** y **todo usuario es Lifetime Pro**, siempre. Se ignoran las suscripciones, las licencias self-host y el plan Free:

| | Plan | Límites |
|---|---|---|
| Workspace | Team | 100.000 miembros (el máximo del catálogo), unos 2 PB de almacenamiento, archivos de hasta 500 MB, historial de 30 días |
| Usuario | Lifetime Pro | 1 TB |
| IA | Ilimitada para todos | (igual necesita un proveedor configurado) |

Dónde está:
- [`core/entitlement/kamayuq.ts`](packages/backend/server/src/core/entitlement/kamayuq.ts): el plan forzado y el freno de producción.
- `core/entitlement/service.ts`: `resolveBestEntitlement` devuelve el plan forzado. El constructor llama al freno.
- `core/quota/state.ts`: la IA ilimitada del usuario respeta el plan forzado.

Las capas de licencia, pagos y validación siguen en el código para estudiarlas, pero ya no deciden el plan. Algunos tests de `entitlement`, `quota` y `license` esperan el comportamiento original y van a fallar.

**Freno de producción:** con este cambio el server **no arranca** fuera de `NODE_ENV=development` o `test`. La licencia EE solo permite modificar el backend para desarrollo y pruebas.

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
