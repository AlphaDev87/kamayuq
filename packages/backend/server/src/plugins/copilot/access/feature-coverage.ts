import type { ByokFeatureKind } from '../byok/types';

/** Qué claves propias puede usar cada función de la IA. */
export type ByokSourceCoverage = {
  /** Clave personal de quien hace el pedido. */
  personal: boolean;
  /** Clave local de la app de escritorio. */
  local: boolean;
  /** Clave del espacio de trabajo. */
  server: boolean;
};

const DEFAULT_BYOK_COVERAGE: ByokSourceCoverage = {
  personal: true,
  local: true,
  server: true,
};

// Tareas de fondo: nunca con la clave de una persona.
const BACKGROUND_COVERAGE: ByokSourceCoverage = {
  personal: false,
  local: false,
  server: true,
};

const BYOK_COVERAGE: Partial<Record<ByokFeatureKind, ByokSourceCoverage>> = {
  transcript: { personal: true, local: false, server: true },
  embedding: BACKGROUND_COVERAGE,
  workspace_indexing: BACKGROUND_COVERAGE,
  rerank: BACKGROUND_COVERAGE,
};

export function getByokSourceCoverage(
  featureKind?: ByokFeatureKind
): ByokSourceCoverage {
  return (featureKind && BYOK_COVERAGE[featureKind]) ?? DEFAULT_BYOK_COVERAGE;
}
