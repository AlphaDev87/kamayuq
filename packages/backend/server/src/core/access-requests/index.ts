import { Module } from '@nestjs/common';

import { MailModule } from '../mail';
import { NotificationModule } from '../notification';
import { PermissionModule } from '../permission';
import { AccessRequestResolver } from './resolver';
import { AccessRequestService } from './service';

// Kamayuq (#35): solicitudes de acceso con aprobación.
@Module({
  imports: [PermissionModule, MailModule, NotificationModule],
  providers: [AccessRequestService, AccessRequestResolver],
  exports: [AccessRequestService],
})
export class AccessRequestModule {}

export { AccessRequestService } from './service';
