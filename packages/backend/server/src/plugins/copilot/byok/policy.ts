import { Injectable } from '@nestjs/common';

import { ActionForbidden } from '../../../base';
import { Models, WorkspaceRole } from '../../../models';

/**
 * kamayuq: sin planes. Cualquiera puede usar BYOK (API keys propias); lo único
 * que se controla es que solo el dueño o un admin del workspace las configure.
 */
@Injectable()
export class ByokAccessPolicy {
  constructor(private readonly models: Models) {}

  async hasManagementAccess(workspaceId: string, userId?: string) {
    if (!userId) return false;
    const role = await this.models.workspaceUser.getActive(workspaceId, userId);
    return (
      role?.type === WorkspaceRole.Owner || role?.type === WorkspaceRole.Admin
    );
  }

  async assertManagementAccess(workspaceId: string, userId?: string) {
    if (!(await this.hasManagementAccess(workspaceId, userId))) {
      throw new ActionForbidden(
        'BYOK settings require workspace owner or admin.'
      );
    }
  }
}
