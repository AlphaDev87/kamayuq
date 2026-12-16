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
  // Puede usar la IA con la clave de la organización (además de los admins).
  OrganizationAi = 'organization_ai',
}

export const FeaturesShapes = {
  administrator: z.object({}),
  organization_ai: z.object({}),
};

export type UserFeatureName = 'administrator' | 'organization_ai';
export type FeatureName = UserFeatureName;
export type FeatureConfig<T extends FeatureName> = z.infer<
  (typeof FeaturesShapes)[T]
>;

export const FeatureConfigs = {
  administrator: {
    type: FeatureType.Feature,
    configs: {},
  },
  organization_ai: {
    type: FeatureType.Feature,
    configs: {},
  },
} satisfies Record<
  FeatureName,
  { type: FeatureType; configs: FeatureConfig<FeatureName> }
>;
