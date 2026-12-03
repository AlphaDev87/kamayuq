-- kamayuq: borrar todo registro de pagos, suscripciones, licencias y planes.
-- Escrita a mano: `prisma migrate diff` también proponía borrar tablas que
-- administra el módulo nativo (embeddings, runtime, anti-abuso de invitaciones),
-- que Prisma no conoce. Esas NO se tocan.

-- Cuotas: dejar de apuntar a entitlements
ALTER TABLE "effective_user_quota_states" DROP CONSTRAINT IF EXISTS "effective_user_quota_states_source_entitlement_id_fkey";
ALTER TABLE "effective_workspace_quota_states" DROP CONSTRAINT IF EXISTS "effective_workspace_quota_states_source_entitlement_id_fkey";
ALTER TABLE "effective_user_quota_states" DROP COLUMN IF EXISTS "source_entitlement_id";
ALTER TABLE "effective_workspace_quota_states" DROP COLUMN IF EXISTS "source_entitlement_id";

-- Planes asignados (suscripciones, licencias, regalos del admin)
DROP TABLE IF EXISTS "entitlements";

-- Pagos (Stripe / RevenueCat)
DROP TABLE IF EXISTS "user_stripe_customers";
DROP TABLE IF EXISTS "provider_subscriptions";
DROP TABLE IF EXISTS "invoices";
DROP TABLE IF EXISTS "payment_events";
DROP TABLE IF EXISTS "subscription_trial_usages";

-- Licencias self-host
DROP TABLE IF EXISTS "licenses";
DROP TABLE IF EXISTS "installed_licenses";

DROP TYPE IF EXISTS "IapStore";
DROP TYPE IF EXISTS "Provider";
