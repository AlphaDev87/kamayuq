import { Injectable, Logger } from '@nestjs/common';

import { Models } from '../../models';

const STAFF = ['@toeverything.info', '@affine.pro'];

@Injectable()
export class FeatureService {
  protected logger = new Logger(FeatureService.name);

  constructor(private readonly models: Models) {}

  // ======== Admin ========
  isStaff(email: string) {
    for (const domain of STAFF) {
      if (email.endsWith(domain)) {
        return true;
      }
    }
    return false;
  }

  isAdmin(userId: string) {
    return this.models.userFeature.has(userId, 'administrator');
  }

  addAdmin(userId: string) {
    return this.models.userFeature.add(userId, 'administrator', 'Admin user');
  }

  // ======== IA de la organización ========
  /** Los admins y quienes tienen la marca `organization_ai`. */
  async canUseOrganizationAi(userId: string) {
    const features = await this.models.userFeature.list(userId, undefined, [
      'administrator',
      'organization_ai',
    ]);
    return features.length > 0;
  }
}
