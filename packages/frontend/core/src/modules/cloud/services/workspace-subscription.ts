import { Service } from '@toeverything/infra';

import { WorkspaceSubscription } from '../entities/workspace-subscription';

// kamayuq: sin pagos (ver ../entities/workspace-subscription.ts)
export class WorkspaceSubscriptionService extends Service {
  subscription = this.framework.createEntity(WorkspaceSubscription);
}
