import { Injectable } from '@nestjs/common';

import { BaseModel } from './base';

export type CreateAiToolChangeInput = {
  workspaceId: string;
  userId: string;
  sessionId?: string | null;
  tool: string;
  targetId?: string | null;
  status: 'success' | 'error';
  error?: string | null;
  durationMs: number;
};

/** Kamayuq (#34): registro de cada cambio que hizo la IA (sin texto). */
@Injectable()
export class AiToolChangeModel extends BaseModel {
  async create(input: CreateAiToolChangeInput) {
    return await this.db.aiToolChange.create({ data: input });
  }

  /** Los últimos cambios de un espacio, del más nuevo al más viejo. */
  async listByWorkspace(workspaceId: string, limit = 50) {
    return await this.db.aiToolChange.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
