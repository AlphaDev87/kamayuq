import { z } from 'zod';

// kamayuq: sin planes. Solo límites técnicos (ver core/quota/limits.ts).
export interface UserQuota {
  blobLimit: number;
  storageQuota: number;
  historyPeriod: number;
}

export type WorkspaceQuota = UserQuota;

export enum FeatureType {
  Feature,
  Quota,
}

export enum Feature {
  Admin = 'administrator',
}

export const FeaturesShapes = {
  administrator: z.object({}),
};

export type UserFeatureName = 'administrator';
export type FeatureName = UserFeatureName;
export type FeatureConfig<T extends FeatureName> = z.infer<
  (typeof FeaturesShapes)[T]
>;

export const FeatureConfigs = {
  administrator: {
    type: FeatureType.Feature,
    configs: {},
  },
} satisfies Record<
  FeatureName,
  { type: FeatureType; configs: FeatureConfig<FeatureName> }
>;
