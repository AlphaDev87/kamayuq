import { Injectable } from '@nestjs/common';

import { BaseModel } from './base';

/** Dueño de una clave: un espacio de trabajo o una persona (clave personal). */
export type ByokOwner = { workspaceId: string } | { userId: string };

@Injectable()
export class CopilotWorkspaceByokConfigModel extends BaseModel {
  async markFailure(owner: ByokOwner, id: string, message: string) {
    await this.db.aiWorkspaceByokConfig.updateMany({
      where: { id, ...owner },
      data: {
        lastError: message,
        lastErrorAt: new Date(),
      },
    });
  }

  async touchUsed(owner: ByokOwner, id: string) {
    await this.db.aiWorkspaceByokConfig.updateMany({
      where: { id, ...owner },
      data: { lastUsedAt: new Date() },
    });
  }
}
