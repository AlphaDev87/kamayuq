import { Entity, LiveData } from '@toeverything/infra';

import {
  FIXED_TEAM_SUBSCRIPTION,
  type SubscriptionType,
} from './subscription';

/**
 * kamayuq: sin pagos. Todo workspace tiene suscripción Team fija
 * (el server aplica el plan real, ver core/quota/plan.ts).
 */
export class WorkspaceSubscription extends Entity {
  subscription$ = new LiveData<SubscriptionType | null | undefined>(
    FIXED_TEAM_SUBSCRIPTION
  );
  isRevalidating$ = new LiveData(false);
  error$ = new LiveData<any | null>(null);

  team$ = this.subscription$.map(subscription => subscription?.plan === 'Team');

  async waitForRevalidation(_signal?: AbortSignal) {}

  revalidate() {}
}
