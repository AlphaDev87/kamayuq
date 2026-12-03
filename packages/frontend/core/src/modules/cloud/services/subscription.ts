import { Service } from '@toeverything/infra';

import { Subscription } from '../entities/subscription';

// kamayuq: sin pagos (ver ../entities/subscription.ts)
export class SubscriptionService extends Service {
  subscription = this.framework.createEntity(Subscription);
}
