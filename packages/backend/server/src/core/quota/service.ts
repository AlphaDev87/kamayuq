import { Injectable, Logger } from '@nestjs/common';

import { OnEvent } from '../../base';
import type { UserQuota, WorkspaceQuota } from '../../models';
import { QuotaStateService } from './state';
import {
  UserQuotaHumanReadableType,
  UserQuotaType,
  WorkspaceQuotaHumanReadableType,
  WorkspaceQuotaType,
} from './types';
import { formatDate, formatSize } from './utils';

type UserQuotaWithUsage = Omit<UserQuotaType, 'humanReadable'>;
export type WorkspaceQuotaWithUsage = Omit<WorkspaceQuotaType, 'humanReadable'>;

type QuotaStateRow = {
  blobLimit: bigint;
  storageQuota: bigint;
  historyPeriodSeconds: number;
};

/**
 * kamayuq: sin planes. Las cuotas son los límites técnicos de
 * core/quota/limits.ts más el uso de almacenamiento.
 */
@Injectable()
export class QuotaService {
  protected logger = new Logger(QuotaService.name);

  constructor(private readonly quotaState: QuotaStateService) {}

  @OnEvent('user.postCreated')
  async onUserCreated({ id }: Events['user.postCreated']) {
    await this.quotaState.reconcileUserQuotaState(id);
  }

  async getUserQuota(userId: string): Promise<UserQuota> {
    const state = await this.quotaState.reconcileUserQuotaState(userId);
    return this.quotaFromState(state);
  }

  async getUserQuotaWithUsage(userId: string): Promise<UserQuotaWithUsage> {
    const state = await this.quotaState.reconcileUserQuotaState(userId);
    return {
      ...this.quotaFromState(state),
      usedStorageQuota: Number(state.usedStorageQuota),
    };
  }

  async getUserStorageUsage(userId: string) {
    const state = await this.quotaState.reconcileUserQuotaState(userId);
    return Number(state.usedStorageQuota);
  }

  async getWorkspaceStorageUsage(workspaceId: string) {
    const state =
      await this.quotaState.reconcileWorkspaceQuotaState(workspaceId);
    return Number(state.usedStorageQuota);
  }

  async getWorkspaceQuota(workspaceId: string): Promise<WorkspaceQuota> {
    const state =
      await this.quotaState.reconcileWorkspaceQuotaState(workspaceId);
    return this.quotaFromState(state);
  }

  async getWorkspaceQuotaWithUsage(
    workspaceId: string
  ): Promise<WorkspaceQuotaWithUsage> {
    const state =
      await this.quotaState.reconcileWorkspaceQuotaState(workspaceId);
    return {
      ...this.quotaFromState(state),
      usedStorageQuota: Number(state.usedStorageQuota),
      memberCount: state.memberCount,
    };
  }

  formatUserQuota(quota: UserQuotaWithUsage): UserQuotaHumanReadableType {
    return {
      blobLimit: formatSize(quota.blobLimit),
      storageQuota: formatSize(quota.storageQuota),
      usedStorageQuota: formatSize(quota.usedStorageQuota),
      historyPeriod: formatDate(quota.historyPeriod),
    };
  }

  formatWorkspaceQuota(
    quota: WorkspaceQuotaWithUsage
  ): WorkspaceQuotaHumanReadableType {
    return {
      blobLimit: formatSize(quota.blobLimit),
      storageQuota: formatSize(quota.storageQuota),
      storageQuotaUsed: formatSize(quota.usedStorageQuota),
      historyPeriod: formatDate(quota.historyPeriod),
      memberCount: quota.memberCount.toString(),
    };
  }

  async getUserQuotaCalculator(userId: string) {
    const quota = await this.getUserQuotaWithUsage(userId);
    return this.generateQuotaCalculator(
      quota.storageQuota,
      quota.blobLimit,
      quota.usedStorageQuota
    );
  }

  async getWorkspaceQuotaCalculator(workspaceId: string) {
    const quota = await this.getWorkspaceQuotaWithUsage(workspaceId);
    return this.generateQuotaCalculator(
      quota.storageQuota,
      quota.blobLimit,
      quota.usedStorageQuota
    );
  }

  private generateQuotaCalculator(
    storageQuota: number,
    blobLimit: number,
    usedQuota: number
  ) {
    const checkExceeded = (recvSize: number) => {
      const currentSize = usedQuota + recvSize;
      if (currentSize > storageQuota) {
        this.logger.warn(
          `storage size limit exceeded: ${currentSize} > ${storageQuota}`
        );
        return { storageQuotaExceeded: true, blobQuotaExceeded: false };
      } else if (recvSize > blobLimit) {
        this.logger.warn(
          `blob size limit exceeded: ${recvSize} > ${blobLimit}`
        );
        return { storageQuotaExceeded: false, blobQuotaExceeded: true };
      } else {
        return;
      }
    };
    return checkExceeded;
  }

  private quotaFromState(state: QuotaStateRow): UserQuota {
    return {
      blobLimit: Number(state.blobLimit),
      storageQuota: Number(state.storageQuota),
      historyPeriod: state.historyPeriodSeconds,
    };
  }
}
