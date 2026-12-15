-- kamayuq: solicitudes de acceso con aprobación (#35). Reemplaza la tabla
-- `solicitudes_acceso` de Chasqui. Cada espacio decide si aparece en el
-- formulario público (apagado por defecto).

ALTER TABLE "workspaces" ADD COLUMN "enable_access_requests" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "access_requests" (
    "id" VARCHAR NOT NULL,
    "workspace_id" VARCHAR NOT NULL,
    "email" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "reason" VARCHAR,
    "status" VARCHAR NOT NULL,
    "user_id" VARCHAR,
    "decided_by" VARCHAR,
    "decided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "access_requests_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "access_requests_workspace_id_status_created_at_idx" ON "access_requests"("workspace_id", "status", "created_at");
CREATE INDEX "access_requests_email_idx" ON "access_requests"("email");
CREATE INDEX "access_requests_user_id_idx" ON "access_requests"("user_id");

ALTER TABLE "access_requests" ADD CONSTRAINT "access_requests_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
