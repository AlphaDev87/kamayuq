import { Field, ObjectType } from '@nestjs/graphql';
import { SafeIntResolver } from 'graphql-scalars';

import { UserQuota, WorkspaceQuota } from '../../models';

// kamayuq: sin planes. Las cuotas solo exponen límites técnicos y uso.

@ObjectType()
export class UserQuotaHumanReadableType {
  @Field()
  blobLimit!: string;

  @Field()
  storageQuota!: string;

  @Field()
  usedStorageQuota!: string;

  @Field()
  historyPeriod!: string;
}

@ObjectType()
export class UserQuotaType implements UserQuota {
  @Field(() => SafeIntResolver)
  blobLimit!: number;

  @Field(() => SafeIntResolver)
  storageQuota!: number;

  @Field(() => SafeIntResolver)
  usedStorageQuota!: number;

  @Field(() => SafeIntResolver)
  historyPeriod!: number;

  @Field(() => UserQuotaHumanReadableType)
  humanReadable!: UserQuotaHumanReadableType;
}

@ObjectType()
export class UserQuotaUsageType {
  @Field(() => SafeIntResolver, {
    name: 'storageQuota',
    deprecationReason: "use `UserQuotaType['usedStorageQuota']` instead",
  })
  storageQuota!: number;
}

@ObjectType()
export class WorkspaceQuotaHumanReadableType {
  @Field()
  blobLimit!: string;

  @Field()
  storageQuota!: string;

  @Field()
  storageQuotaUsed!: string;

  @Field()
  historyPeriod!: string;

  @Field()
  memberCount!: string;
}

@ObjectType()
export class WorkspaceQuotaType implements WorkspaceQuota {
  @Field(() => SafeIntResolver)
  blobLimit!: number;

  @Field(() => SafeIntResolver)
  storageQuota!: number;

  @Field(() => SafeIntResolver)
  usedStorageQuota!: number;

  @Field(() => SafeIntResolver)
  historyPeriod!: number;

  @Field()
  memberCount!: number;

  @Field()
  humanReadable!: WorkspaceQuotaHumanReadableType;
}
