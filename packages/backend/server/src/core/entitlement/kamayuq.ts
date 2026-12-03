import { resolveEntitlementV1, type ResolvedEntitlement } from '../../native';

/**
 * kamayuq — clon de AFFiNE para aprendizaje local (ver README.md).
 *
 * Reemplaza la resolución de planes: ignora suscripciones, licencias self-host
 * y el plan Free.
 *   - Todo workspace es Team con KAMAYUQ_TEAM_SEATS asientos.
 *   - Todo usuario es Lifetime Pro.
 *   - IA ilimitada para todos.
 *
 * La licencia EE de packages/backend solo permite esto para desarrollo y
 * pruebas: assertKamayuqDevOnly() impide arrancar el server fuera de
 * NODE_ENV=development/test.
 */

/** Máximo que acepta el catálogo de planes (MAX_SEAT_QUANTITY en native/src/entitlement.rs). */
export const KAMAYUQ_TEAM_SEATS = 100_000;

export function assertKamayuqDevOnly() {
  if (!env.dev && !env.testing) {
    throw new Error(
      'kamayuq: este backend tiene el plan Team forzado y es solo para desarrollo ' +
        'y pruebas (licencia AFFiNE EE). No arranca con NODE_ENV=' +
        env.NODE_ENV +
        '. Usá NODE_ENV=development.'
    );
  }
}

export function kamayuqEntitlement(
  targetType: 'user' | 'workspace',
  targetId: string
): ResolvedEntitlement {
  const workspace = targetType === 'workspace';
  const resolved = resolveEntitlementV1({
    deploymentType: 'cloud',
    targetType,
    targetId,
    plan: workspace ? 'team' : 'lifetime_pro',
    quantity: workspace ? KAMAYUQ_TEAM_SEATS : undefined,
    now: new Date().toISOString(),
  });

  return {
    ...resolved,
    quota: { ...resolved.quota, copilotActionLimit: undefined },
    flags: { ...resolved.flags, unlimitedCopilot: true },
  };
}
