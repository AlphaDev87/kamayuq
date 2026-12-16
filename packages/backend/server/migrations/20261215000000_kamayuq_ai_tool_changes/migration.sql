-- kamayuq: registro de los cambios de la IA (#34). Una fila por cada herramienta
-- de escritura que corrió: quién, en qué espacio y sesión, sobre qué, el
-- resultado y cuánto tardó. Sin texto. Reemplaza la tabla `acciones` de Chasqui.

CREATE TABLE "ai_tool_changes" (
    "id" VARCHAR NOT NULL,
    "workspace_id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "session_id" VARCHAR,
    "tool" VARCHAR NOT NULL,
    "target_id" VARCHAR,
    "status" VARCHAR NOT NULL,
    "error" VARCHAR,
    "duration_ms" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_tool_changes_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_tool_changes_workspace_id_created_at_idx" ON "ai_tool_changes"("workspace_id", "created_at");
CREATE INDEX "ai_tool_changes_user_id_created_at_idx" ON "ai_tool_changes"("user_id", "created_at");
CREATE INDEX "ai_tool_changes_session_id_idx" ON "ai_tool_changes"("session_id");

ALTER TABLE "ai_tool_changes" ADD CONSTRAINT "ai_tool_changes_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
