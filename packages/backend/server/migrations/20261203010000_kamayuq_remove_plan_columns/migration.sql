-- kamayuq: las cuotas ya no tienen plan. Se quitan las columnas de plan,
-- asientos, sobrecupo, "cuota del dueño" y flags de IA. Quedan los límites
-- técnicos (ver src/core/quota/limits.ts) y el uso.

ALTER TABLE "effective_user_quota_states"
  DROP COLUMN IF EXISTS "plan",
  DROP COLUMN IF EXISTS "copilot_action_limit",
  DROP COLUMN IF EXISTS "flags";

ALTER TABLE "effective_workspace_quota_states"
  DROP CONSTRAINT IF EXISTS "effective_workspace_quota_states_owner_user_id_fkey";
DROP INDEX IF EXISTS "effective_workspace_quota_states_owner_user_id_idx";

ALTER TABLE "effective_workspace_quota_states"
  DROP COLUMN IF EXISTS "plan",
  DROP COLUMN IF EXISTS "owner_user_id",
  DROP COLUMN IF EXISTS "uses_owner_quota",
  DROP COLUMN IF EXISTS "seat_limit",
  DROP COLUMN IF EXISTS "overcapacity_member_count",
  DROP COLUMN IF EXISTS "flags";
