import { Module } from '@nestjs/common';

import { MailModule } from '../mail';
import { PermissionModule } from '../permission';
import { AccessRequestResolver } from './resolver';
import { AccessRequestService } from './service';

// Kamayuq (#35): solicitudes de acceso con aprobación.
@Module({
  imports: [PermissionModule, MailModule],
  providers: [AccessRequestService, AccessRequestResolver],
  exports: [AccessRequestService],
})
export class AccessRequestModule {}

export { AccessRequestService } from './service';
