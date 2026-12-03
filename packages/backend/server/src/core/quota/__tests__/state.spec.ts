import { randomUUID } from 'node:crypto';

import { PrismaClient } from '@prisma/client';
import ava, { ExecutionContext, TestFn } from 'ava';

import {
  createTestingModule,
  type TestingModule,
} from '../../../__tests__/utils';
import { ConfigFactory, EventBus } from '../../../base';
import {
  Models,
  Workspace,
  WorkspaceMemberStatus,
  WorkspaceRole,
} from '../../../models';
import { QuotaService } from '../service';
import { QuotaServiceModule } from '../service.module';
import { QuotaStateService } from '../state';

// kamayuq: sin planes. Las cuotas son los límites técnicos de
// core/quota/limits.ts (iguales para todos) más el uso de almacenamiento.

interface Context {
  module: TestingModule;
  db: PrismaClient;
  models: Models;
  quota: QuotaService;
  state: QuotaStateService;
}

const test = ava.serial as TestFn<Context>;
const ONE_MB = 1024 * 1024;
const ONE_GB = 1024 * ONE_MB;
const ONE_DAY_SECONDS = 24 * 60 * 60;
const DEFAULT_LIMITS = {
  blobLimit: 500 * ONE_MB,
  storageQuota: 100 * ONE_GB,
  historyPeriod: 30 * ONE_DAY_SECONDS,
};

test.before(async t => {
  const module = await createTestingModule({
    imports: [QuotaServiceModule],
  });
  t.context.module = module;
  t.context.db = module.get(PrismaClient);
  t.context.models = module.get(Models);
  t.context.quota = module.get(QuotaService);
  t.context.state = module.get(QuotaStateService);
});

test.beforeEach(async t => {
  t.context.module.get(ConfigFactory).override({ quota: DEFAULT_LIMITS });
  await t.context.module.initTestingDB();
});

test.after.always(async t => {
  await t.context.module.close();
});

test('workspace quota state uses current member rows', async t => {
  const { workspace } = await createWorkspace(t);
  const member = await t.context.models.user.create({
    email: `${randomUUID()}@affine.pro`,
  });
  await t.context.models.workspaceUser.set(
    workspace.id,
    member.id,
    WorkspaceRole.Collaborator,
    { status: WorkspaceMemberStatus.Accepted }
  );
  await t.context.db.workspaceMember.deleteMany({
    where: { workspaceId: workspace.id, userId: member.id },
  });

  const [state] = await Promise.all([
    t.context.state.reconcileWorkspaceQuotaState(workspace.id),
    t.context.state.reconcileWorkspaceQuotaState(workspace.id),
    t.context.state.reconcileWorkspaceQuotaState(workspace.id),
  ]);

  t.is(state.memberCount, 1);
});

test('user and workspace quotas use the default technical limits', async t => {
  const { owner, workspace } = await createWorkspace(t);

  const userQuota = await t.context.quota.getUserQuota(owner.id);
  const workspaceQuota = await t.context.quota.getWorkspaceQuota(workspace.id);

  for (const quota of [userQuota, workspaceQuota]) {
    t.is(quota.blobLimit, DEFAULT_LIMITS.blobLimit);
    t.is(quota.storageQuota, DEFAULT_LIMITS.storageQuota);
    t.is(quota.historyPeriod, DEFAULT_LIMITS.historyPeriod);
  }
});

test('quota limits follow the quota config', async t => {
  const { owner, workspace } = await createWorkspace(t);
  t.context.module.get(ConfigFactory).override({
    quota: { blobLimit: ONE_MB, storageQuota: ONE_GB, historyPeriod: 60 },
  });

  const userState = await t.context.state.reconcileUserQuotaState(owner.id);
  const workspaceState = await t.context.state.reconcileWorkspaceQuotaState(
    workspace.id
  );

  for (const state of [userState, workspaceState]) {
    t.is(state.blobLimit, BigInt(ONE_MB));
    t.is(state.storageQuota, BigInt(ONE_GB));
    t.is(state.historyPeriodSeconds, 60);
  }
});

test('quota service exposes history period in seconds', async t => {
  const { workspace } = await createWorkspace(t);
  const workspaceQuota = await t.context.quota.getWorkspaceQuotaWithUsage(
    workspace.id
  );

  t.is(workspaceQuota.historyPeriod, 30 * ONE_DAY_SECONDS);
  t.is(
    t.context.quota.formatWorkspaceQuota(workspaceQuota).historyPeriod,
    '30 days'
  );
});

test('quota state reconcile does not publish unchanged snapshots', async t => {
  const user = await t.context.models.user.create({
    email: 'quota-event-owner@affine.pro',
  });
  await t.context.db.effectiveUserQuotaState.deleteMany({
    where: { userId: user.id },
  });
  const event = t.context.module.get(EventBus);
  let changes = 0;
  event.on('user.quota_state.changed', ({ userId }) => {
    if (userId === user.id) {
      changes += 1;
    }
  });

  await Promise.all([
    t.context.state.reconcileUserQuotaState(user.id),
    t.context.state.reconcileUserQuotaState(user.id),
    t.context.state.reconcileUserQuotaState(user.id),
  ]);
  await t.context.state.reconcileUserQuotaState(user.id);

  t.is(changes, 1);
});

test('user quota state aggregates owned storage from new permission table only', async t => {
  const { owner, workspace } = await createWorkspace(t);
  await addBlob(t, workspace, 'blob', ONE_GB);

  const first = await t.context.state.reconcileUserQuotaState(owner.id);
  await t.context.db.workspaceMember.deleteMany({
    where: { workspaceId: workspace.id, userId: owner.id },
  });
  const second = await t.context.state.reconcileUserQuotaState(owner.id);

  t.is(first.usedStorageQuota, BigInt(ONE_GB));
  t.is(second.usedStorageQuota, 0n);
});

test('member count does not make a workspace readonly', async t => {
  const { workspace } = await createWorkspace(t);
  await addAcceptedMembers(t, workspace.id, 20);

  const state = await t.context.state.reconcileWorkspaceQuotaState(
    workspace.id
  );

  t.is(state.memberCount, 21);
  t.false(state.readonly);
  t.deepEqual(state.readonlyReasons, []);
});

test('storage overflow sets readonly state', async t => {
  t.context.module.get(ConfigFactory).override({
    quota: { storageQuota: 10 * ONE_GB },
  });
  const { workspace } = await createWorkspace(t);
  for (let index = 0; index < 11; index++) {
    await addBlob(t, workspace, `blob-${index}`, ONE_GB);
  }

  const state = await t.context.state.reconcileWorkspaceQuotaState(
    workspace.id
  );

  t.true(state.readonly);
  t.deepEqual(state.readonlyReasons, ['storage_overflow']);
  t.is(state.usedStorageQuota, BigInt(11 * ONE_GB));
});

async function createWorkspace(t: ExecutionContext<Context>) {
  const owner = await t.context.models.user.create({
    email: `${randomUUID()}@affine.pro`,
  });
  const workspace = await t.context.models.workspace.create(owner.id);

  return { owner, workspace };
}

async function addAcceptedMembers(
  t: ExecutionContext<Context>,
  workspaceId: string,
  count: number
) {
  for (let index = 0; index < count; index++) {
    const member = await t.context.models.user.create({
      email: `${randomUUID()}@affine.pro`,
    });
    await t.context.models.workspaceUser.set(
      workspaceId,
      member.id,
      WorkspaceRole.Collaborator,
      { status: WorkspaceMemberStatus.Accepted }
    );
  }
}

async function addBlob(
  t: ExecutionContext<Context>,
  workspace: Workspace,
  key: string,
  size: number
) {
  await t.context.models.blob.upsert({
    workspaceId: workspace.id,
    key,
    mime: 'application/octet-stream',
    size,
  });
}
