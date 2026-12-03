import { Injectable } from '@nestjs/common';
import {
  type EffectiveUserQuotaState,
  type EffectiveWorkspaceQuotaState,
  PrismaClient,
} from '@prisma/client';

import { Config, EventBus, OnEvent } from '../../base';

const STATE_TTL = 1000 * 60 * 10;

declare global {
  interface Events {
    'user.quota_state.changed': {
      userId: string;
    };
    'workspace.quota_state.changed': {
      workspaceId: string;
    };
  }
}

@Injectable()
export class QuotaStateService {
  private readonly userReconciliations = new Map<
    string,
    Promise<EffectiveUserQuotaState>
  >();
  private readonly workspaceReconciliations = new Map<
    string,
    Promise<EffectiveWorkspaceQuotaState>
  >();

  constructor(
    private readonly db: PrismaClient,
    private readonly event: EventBus,
    private readonly config: Config
  ) {}

  /** kamayuq: límites técnicos iguales para todos (ver ./limits.ts). */
  private limits() {
    const { blobLimit, storageQuota, historyPeriod } = this.config.quota;
    return {
      blobLimit: BigInt(blobLimit),
      storageQuota: BigInt(storageQuota),
      historyPeriodSeconds: historyPeriod,
    };
  }

  async getWorkspaceQuotaState(workspaceId: string) {
    return await this.db.effectiveWorkspaceQuotaState.findUnique({
      where: { workspaceId },
    });
  }

  async reconcileUserQuotaState(
    userId: string,
    options: { emit?: boolean } = {}
  ) {
    const key = `${userId}:${options.emit ?? true}`;
    return await this.reconcileOnce(this.userReconciliations, key, () =>
      this.reconcileUserQuotaStateNow(userId, options)
    );
  }

  private async reconcileUserQuotaStateNow(
    userId: string,
    options: { emit?: boolean }
  ) {
    const [previous, usedStorageQuota] = await Promise.all([
      this.db.effectiveUserQuotaState.findUnique({ where: { userId } }),
      this.getOwnerStorageUsage(userId),
    ]);
    const now = new Date();

    const update = {
      ...this.limits(),
      usedStorageQuota,
      known: true,
      stale: false,
      lastReconciledAt: now,
      staleAfter: this.staleAfter(now),
    };
    const state = await this.db.effectiveUserQuotaState.upsert({
      where: { userId },
      update,
      create: { userId, ...update },
    });
    if ((options.emit ?? true) && this.userQuotaStateChanged(previous, state)) {
      await this.event.emitAsync('user.quota_state.changed', { userId });
    }
    return state;
  }

  async reconcileWorkspaceQuotaState(
    workspaceId: string,
    options: { emit?: boolean } = {}
  ) {
    const key = `${workspaceId}:${options.emit ?? true}`;
    return await this.reconcileOnce(this.workspaceReconciliations, key, () =>
      this.reconcileWorkspaceQuotaStateNow(workspaceId, options)
    );
  }

  private async reconcileOnce<T>(
    reconciliations: Map<string, Promise<T>>,
    key: string,
    reconcile: () => Promise<T>
  ) {
    const existing = reconciliations.get(key);
    if (existing) {
      return await existing;
    }

    const reconciliation = reconcile();
    reconciliations.set(key, reconciliation);
    try {
      return await reconciliation;
    } finally {
      if (reconciliations.get(key) === reconciliation) {
        reconciliations.delete(key);
      }
    }
  }

  private async reconcileWorkspaceQuotaStateNow(
    workspaceId: string,
    options: { emit?: boolean }
  ) {
    const [previous, memberCount, usedStorageQuota] = await Promise.all([
      this.db.effectiveWorkspaceQuotaState.findUnique({
        where: { workspaceId },
      }),
      this.getMemberCount(workspaceId),
      this.getWorkspaceStorageUsage(workspaceId),
    ]);
    const limits = this.limits();
    // kamayuq: lo único que deja un workspace en solo lectura es pasarse del
    // almacenamiento (límite técnico), no la cantidad de miembros.
    const readonlyReasons =
      usedStorageQuota > limits.storageQuota ? ['storage_overflow'] : [];
    const now = new Date();

    const update = {
      ...limits,
      memberCount,
      usedStorageQuota,
      readonly: readonlyReasons.length > 0,
      readonlyReasons,
      known: true,
      stale: false,
      lastReconciledAt: now,
      staleAfter: this.staleAfter(now),
    };
    const state = await this.db.effectiveWorkspaceQuotaState.upsert({
      where: { workspaceId },
      update,
      create: { workspaceId, ...update },
    });
    if (
      (options.emit ?? true) &&
      this.workspaceQuotaStateChanged(previous, state)
    ) {
      await this.event.emitAsync('workspace.quota_state.changed', {
        workspaceId,
      });
    }
    return state;
  }

  async reconcileAllEntitlementProjection() {
    const [users, workspaces] = await Promise.all([
      this.db.user.findMany({ select: { id: true } }),
      this.db.workspace.findMany({ select: { id: true } }),
    ]);

    await this.reconcileMany([
      ...users.map(user => () => this.reconcileUserQuotaState(user.id)),
      ...workspaces.map(
        workspace => () => this.reconcileWorkspaceQuotaState(workspace.id)
      ),
    ]);
  }

  @OnEvent('workspace.members.updated')
  async onWorkspaceMembersUpdated({
    workspaceId,
  }: Events['workspace.members.updated']) {
    await this.reconcileWorkspaceQuotaState(workspaceId);
  }

  @OnEvent('workspace.owner.changed')
  async onWorkspaceOwnerChanged({
    from,
    to,
  }: Events['workspace.owner.changed']) {
    await Promise.all([
      this.reconcileUserQuotaState(from),
      this.reconcileUserQuotaState(to),
    ]);
  }

  @OnEvent('workspace.blobs.updated')
  async onWorkspaceBlobsUpdated({
    workspaceId,
  }: Events['workspace.blobs.updated']) {
    await this.reconcileWorkspaceQuotaState(workspaceId);
  }

  // Uso informativo: suma de lo que ocupan los workspaces que el usuario posee.
  private async getOwnerStorageUsage(userId: string) {
    const owned = await this.db.workspaceMember.findMany({
      where: { userId, role: 'owner', state: 'active' },
      select: { workspaceId: true },
    });
    const usages = await this.mapMany(owned, ({ workspaceId }) =>
      this.getWorkspaceStorageUsage(workspaceId)
    );
    return usages.reduce((total, usage) => total + usage, 0n);
  }

  private async getMemberCount(workspaceId: string) {
    const [members, invitations] = await Promise.all([
      this.db.workspaceMember.count({
        where: { workspaceId, state: 'active' },
      }),
      this.db.workspaceInvitation.count({
        where: {
          workspaceId,
          status: {
            not: 'waiting_review',
          },
        },
      }),
    ]);
    return members + invitations;
  }

  private async getWorkspaceStorageUsage(workspaceId: string) {
    const [blobSum, commentAttachmentSum] = await Promise.all([
      this.db.blob.aggregate({
        where: {
          workspaceId,
          deletedAt: null,
        },
        _sum: {
          size: true,
        },
      }),
      this.db.commentAttachment.aggregate({
        where: {
          workspaceId,
        },
        _sum: {
          size: true,
        },
      }),
    ]);

    return (
      BigInt(blobSum._sum.size ?? 0) +
      BigInt(commentAttachmentSum._sum.size ?? 0)
    );
  }

  private async reconcileMany(tasks: Array<() => Promise<unknown>>) {
    await this.mapMany(tasks, task => task());
  }

  private async mapMany<T, U>(items: T[], mapper: (item: T) => Promise<U>) {
    const batchSize = 16;
    const results: U[] = [];
    for (let index = 0; index < items.length; index += batchSize) {
      results.push(
        ...(await Promise.all(
          items.slice(index, index + batchSize).map(item => mapper(item))
        ))
      );
    }
    return results;
  }

  private userQuotaStateChanged(
    previous: Awaited<
      ReturnType<PrismaClient['effectiveUserQuotaState']['findUnique']>
    >,
    current: Awaited<
      ReturnType<PrismaClient['effectiveUserQuotaState']['upsert']>
    >
  ) {
    if (!previous) {
      return true;
    }
    return (
      previous.blobLimit !== current.blobLimit ||
      previous.storageQuota !== current.storageQuota ||
      previous.usedStorageQuota !== current.usedStorageQuota ||
      previous.historyPeriodSeconds !== current.historyPeriodSeconds ||
      previous.known !== current.known ||
      previous.stale !== current.stale
    );
  }

  private workspaceQuotaStateChanged(
    previous: Awaited<
      ReturnType<PrismaClient['effectiveWorkspaceQuotaState']['findUnique']>
    >,
    current: Awaited<
      ReturnType<PrismaClient['effectiveWorkspaceQuotaState']['upsert']>
    >
  ) {
    if (!previous) {
      return true;
    }
    return (
      previous.memberCount !== current.memberCount ||
      previous.blobLimit !== current.blobLimit ||
      previous.storageQuota !== current.storageQuota ||
      previous.usedStorageQuota !== current.usedStorageQuota ||
      previous.historyPeriodSeconds !== current.historyPeriodSeconds ||
      previous.readonly !== current.readonly ||
      previous.known !== current.known ||
      previous.stale !== current.stale ||
      previous.readonlyReasons.join(',') !==
        current.readonlyReasons.join(',')
    );
  }

  private staleAfter(now: Date) {
    return new Date(now.getTime() + STATE_TTL);
  }
}
