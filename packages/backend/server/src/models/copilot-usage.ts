import { Injectable } from '@nestjs/common';
import { Transactional } from '@nestjs-cls/transactional';
import { Prisma } from '@prisma/client';

import { BaseModel } from './base';

type CreateAiUsageEventInput = {
  workspaceId: string;
  userId?: string;
  provider: string;
  providerSource: string;
  featureKind: string;
  model?: string | null;
  sessionId?: string;
  taskId?: string;
  actionId?: string;
  billingUnitId?: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  cachedTokens?: number;
};

type UsageAggregateRow = {
  date: string;
  featureKind: string;
  totalTokens: number | bigint | null;
};

@Injectable()
export class CopilotUsageModel extends BaseModel {
  @Transactional()
  async create(input: CreateAiUsageEventInput) {
    await this.db.aiUsageEvent.create({
      data: {
        workspaceId: input.workspaceId,
        userId: input.userId,
        provider: input.provider,
        providerSource: input.providerSource,
        featureKind: input.featureKind,
        model: input.model ?? null,
        sessionId: input.sessionId,
        taskId: input.taskId,
        actionId: input.actionId,
        billingUnitId: input.billingUnitId,
        promptTokens: input.promptTokens ?? 0,
        completionTokens: input.completionTokens ?? 0,
        totalTokens: input.totalTokens ?? 0,
        cachedTokens: input.cachedTokens ?? 0,
      },
    });
  }

  /** Uso por día: de un espacio de trabajo, o de una persona (claves personales). */
  async aggregateByDay(input: {
    workspaceId?: string;
    userId?: string;
    from: Date;
    to: Date;
    providerSources: string[];
  }) {
    if (!input.providerSources.length) return [];
    if (!input.workspaceId === !input.userId) {
      throw new Error(
        'aggregateByDay requires exactly one of workspaceId or userId'
      );
    }
    const owner = input.workspaceId
      ? Prisma.sql`"workspace_id" = ${input.workspaceId}`
      : Prisma.sql`"user_id" = ${input.userId}`;

    const rows = await this.db.$queryRaw<UsageAggregateRow[]>(Prisma.sql`
      SELECT
        to_char(date_trunc('day', "created_at" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS "date",
        "feature_kind" AS "featureKind",
        COALESCE(SUM("total_tokens"), 0)::bigint AS "totalTokens"
      FROM "ai_usage_events"
      WHERE ${owner}
        AND "provider_source" IN (${Prisma.join(input.providerSources)})
        AND "created_at" >= ${input.from}
        AND "created_at" < ${input.to}
      GROUP BY 1, 2
      ORDER BY 1 ASC, 2 ASC
    `);

    return rows.map(row => {
      return {
        date: new Date(`${row.date}T00:00:00.000Z`),
        featureKind: row.featureKind,
        totalTokens: Number(row.totalTokens ?? 0),
      };
    });
  }
}
