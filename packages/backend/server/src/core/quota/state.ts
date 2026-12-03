import { Injectable } from '@nestjs/common';
import {
  type EffectiveUserQuotaState,
  type EffectiveWorkspaceQuotaState,
  PrismaClient,
} from '@prisma/client';

import { EventBus, OnEvent } from '../../base';
import { type Quota, USER_PLAN, WORKSPACE_PLAN } from './plan';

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
    private readonly event: EventBus
  ) {}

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
    // kamayuq: plan fijo (ver ./plan.ts)
    const resolved = USER_PLAN;
    const [previous, usedStorageQuota] = await Promise.all([
      this.db.effectiveUserQuotaState.findUnique({ where: { userId } }),
      this.getOwnerStorageUsage(userId),
    ]);
    const now = new Date();

    const update = {
      plan: resolved.plan,
      sourceEntitlementId: null,
      ...this.quotaData(resolved.quota),
      usedStorageQuota,
      flags: resolved.flags,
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
    const owner = await this.getWorkspaceOwner(workspaceId);
    // kamayuq: plan fijo (ver ./plan.ts). Todo workspace tiene cuota propia
    // (Team), nunca usa la del dueño.
    const resolved = WORKSPACE_PLAN;
    const [previous, memberCount, usedStorageQuota] = await Promise.all([
      this.db.effectiveWorkspaceQuotaState.findUnique({
        where: { workspaceId },
      }),
      this.getChargedMemberCount(workspaceId),
      this.getWorkspaceStorageUsage(workspaceId),
    ]);
    const usesOwnerQuota = false;
    const { quota, plan } = resolved;
    const storageQuota = BigInt(quota.storageQuota);
    const seatLimit = quota.seatLimit ?? 0;
    const overcapacityMemberCount = Math.max(memberCount - seatLimit, 0);
    const readonlyReasons = [
      overcapacityMemberCount > 0 ? 'member_overflow' : null,
      usedStorageQuota > storageQuota ? 'storage_overflow' : null,
    ].filter((reason): reason is string => !!reason);
    const now = new Date();

    const update = {
      plan,
      sourceEntitlementId: null,
      ownerUserId: owner.id,
      usesOwnerQuota,
      seatLimit,
      memberCount,
      overcapacityMemberCount,
      ...this.workspaceQuotaData(quota),
      usedStorageQuota,
      readonly: readonlyReasons.length > 0,
      readonlyReasons,
      flags: resolved.flags,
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
    workspaceId,
    from,
    to,
  }: Events['workspace.owner.changed']) {
    await this.reconcileWorkspaceQuotaState(workspaceId);
    await Promise.all([
      this.reconcileUserQuotaState(from),
      this.reconcileUserQuotaState(to),
    ]);
  }

  @OnEvent('workspace.blobs.updated')
  async onWorkspaceBlobsUpdated({
    workspaceId,
  }: Events['workspace.blobs.updated']) {
    const owner = await this.getWorkspaceOwner(workspaceId);
    await Promise.all([
      this.reconcileWorkspaceQuotaState(workspaceId),
      this.reconcileUserQuotaState(owner.id),
    ]);
  }

  // kamayuq: todo workspace tiene cuota propia, así que nada cuenta contra
  // el almacenamiento del usuario.
  private async getOwnerStorageUsage(_userId: string) {
    return 0n;
  }

  private async getWorkspaceOwner(workspaceId: string) {
    const owner = await this.db.workspaceMember.findFirst({
      where: {
        workspaceId,
        role: 'owner',
        state: 'active',
      },
      select: {
        user: {
          select: {
            id: true,
          },
        },
      },
    });
    if (!owner) {
      throw new Error('Workspace owner not found');
    }
    return owner.user;
  }

  private async getChargedMemberCount(workspaceId: string) {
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

  private quotaData(quota: Quota) {
    return {
      blobLimit: BigInt(quota.blobLimit),
      storageQuota: BigInt(quota.storageQuota),
      historyPeriodSeconds: quota.historyPeriod,
      copilotActionLimit: quota.copilotActionLimit ?? null,
    };
  }

  private workspaceQuotaData(quota: Quota) {
    return {
      blobLimit: BigInt(quota.blobLimit),
      storageQuota: BigInt(quota.storageQuota),
      historyPeriodSeconds: quota.historyPeriod,
    };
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
      previous.plan !== current.plan ||
      previous.sourceEntitlementId !== current.sourceEntitlementId ||
      previous.blobLimit !== current.blobLimit ||
      previous.storageQuota !== current.storageQuota ||
      previous.usedStorageQuota !== current.usedStorageQuota ||
      previous.historyPeriodSeconds !== current.historyPeriodSeconds ||
      previous.copilotActionLimit !== current.copilotActionLimit ||
      previous.known !== current.known ||
      previous.stale !== current.stale ||
      JSON.stringify(previous.flags) !== JSON.stringify(current.flags)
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
      previous.plan !== current.plan ||
      previous.sourceEntitlementId !== current.sourceEntitlementId ||
      previous.ownerUserId !== current.ownerUserId ||
      previous.usesOwnerQuota !== current.usesOwnerQuota ||
      previous.seatLimit !== current.seatLimit ||
      previous.memberCount !== current.memberCount ||
      previous.overcapacityMemberCount !== current.overcapacityMemberCount ||
      previous.blobLimit !== current.blobLimit ||
      previous.storageQuota !== current.storageQuota ||
      previous.usedStorageQuota !== current.usedStorageQuota ||
      previous.historyPeriodSeconds !== current.historyPeriodSeconds ||
      previous.readonly !== current.readonly ||
      previous.known !== current.known ||
      previous.stale !== current.stale ||
      previous.readonlyReasons.join(',') !==
        current.readonlyReasons.join(',') ||
      JSON.stringify(previous.flags) !== JSON.stringify(current.flags)
    );
  }

  private staleAfter(now: Date) {
    return new Date(now.getTime() + STATE_TTL);
  }
}
