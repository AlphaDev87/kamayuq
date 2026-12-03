import { Entity, LiveData } from '@toeverything/infra';

import type { AuthService } from '../services/auth';

/**
 * kamayuq: sin pagos. Cáscara de la suscripción de usuario: misma interfaz que
 * la original, pero no consulta al server. Todo usuario con sesión tiene Pro
 * vitalicio + IA (el server aplica el plan real, ver core/quota/plan.ts).
 */
// Reemplaza el enum que antes se generaba del esquema del server.
export const SubscriptionPlan = {
  Free: 'Free',
  Pro: 'Pro',
  AI: 'AI',
  Team: 'Team',
  SelfHostedTeam: 'SelfHostedTeam',
} as const;
export type SubscriptionPlan =
  (typeof SubscriptionPlan)[keyof typeof SubscriptionPlan];

export type SubscriptionPlanName = 'Pro' | 'AI' | 'Team';

export interface SubscriptionType {
  id: string;
  plan: SubscriptionPlanName;
  recurring: 'Lifetime';
  status: 'Active';
  start: string;
  end: null;
  nextBillAt: null;
  canceledAt: null;
  variant: null;
}

const fixed = (plan: SubscriptionPlanName): SubscriptionType => ({
  id: `kamayuq-${plan}`,
  plan,
  recurring: 'Lifetime',
  status: 'Active',
  start: new Date(0).toISOString(),
  end: null,
  nextBillAt: null,
  canceledAt: null,
  variant: null,
});

export const FIXED_USER_SUBSCRIPTIONS = [fixed('Pro'), fixed('AI')];
export const FIXED_TEAM_SUBSCRIPTION = fixed('Team');

export class Subscription extends Entity {
  // undefined: sin usuario
  subscription$ = this.authService.session.account$.map(account =>
    account ? FIXED_USER_SUBSCRIPTIONS : undefined
  );
  isRevalidating$ = new LiveData(false);
  error$ = new LiveData<any | null>(null);

  pro$ = this.subscription$.map(
    subscriptions => subscriptions?.find(sub => sub.plan === 'Pro') ?? null
  );
  ai$ = this.subscription$.map(
    subscriptions => subscriptions?.find(sub => sub.plan === 'AI') ?? null
  );
  isBeliever$ = this.pro$.map(sub => sub?.recurring === 'Lifetime');

  constructor(private readonly authService: AuthService) {
    super();
  }

  async waitForRevalidation(_signal?: AbortSignal) {}

  revalidate() {}

  reset() {}
}
