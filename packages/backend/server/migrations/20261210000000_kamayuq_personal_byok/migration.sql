-- kamayuq: claves de IA personales (BYOK personal, #33).
-- La misma tabla guarda las claves de un espacio de trabajo y las de una
-- persona: cada fila tiene exactamente un dueño.

ALTER TABLE "ai_workspace_byok_configs"
  ALTER COLUMN "workspace_id" DROP NOT NULL,
  ADD COLUMN "user_id" VARCHAR;

ALTER TABLE "ai_workspace_byok_configs"
  ADD CONSTRAINT "ai_workspace_byok_configs_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "ai_workspace_byok_configs_owner_check"
    CHECK (num_nonnulls("workspace_id", "user_id") = 1);

CREATE UNIQUE INDEX "ai_workspace_byok_configs_user_id_provider_name_key"
  ON "ai_workspace_byok_configs"("user_id", "provider", "name");
CREATE INDEX "ai_workspace_byok_configs_user_id_provider_enabled_sort_ord_idx"
  ON "ai_workspace_byok_configs"("user_id", "provider", "enabled", "sort_order");

-- El conteo de cuota que usaba este índice ya no existe; el uso personal se
-- consulta por persona y fecha.
DROP INDEX IF EXISTS "ai_usage_events_quota_exempt_idx";
CREATE INDEX "ai_usage_events_user_id_provider_source_created_at_idx"
  ON "ai_usage_events"("user_id", "provider_source", "created_at");
