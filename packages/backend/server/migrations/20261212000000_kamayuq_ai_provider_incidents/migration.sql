-- kamayuq: incidentes del proveedor de IA (#33). Cuando el proveedor rechaza
-- la estructura de un pedido queda una fila; si fue un campo de esquema, el
-- servidor lo quita de ahí en más (la lista se carga desde esta tabla).

CREATE TABLE "ai_provider_incidents" (
    "id" VARCHAR NOT NULL,
    "provider" VARCHAR NOT NULL,
    "model" VARCHAR,
    "kind" VARCHAR NOT NULL,
    "field" VARCHAR,
    "tool" VARCHAR,
    "auto_fixed" BOOLEAN NOT NULL,
    "detail" TEXT NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_provider_incidents_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ai_provider_incidents_occurred_at_idx" ON "ai_provider_incidents"("occurred_at");
CREATE INDEX "ai_provider_incidents_provider_kind_idx" ON "ai_provider_incidents"("provider", "kind");
