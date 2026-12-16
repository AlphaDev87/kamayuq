/**
 * Kamayuq (#35): solicitudes de acceso con aprobación.
 *
 * Una persona sin cuenta pide entrar a un espacio que acepta solicitudes. Las
 * revisan los admins del servidor y los dueños o administradores del espacio.
 * Al aprobar se crea la cuenta (o se usa la que ya existe), la persona queda
 * como miembro y le llega un enlace para elegir su contraseña. Abrirlo prueba
 * que el correo es suyo: al elegir la contraseña, el correo queda verificado y
 * la solicitud, completa.
 *
 * Estados: pending → approved → completed, o pending → declined. Cada cambio
 * es un update condicionado al estado anterior: dos clics a la vez no aprueban
 * dos veces.
 *
 * Sin tope de miembros: el control es la aprobación.
 */
import { Injectable, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

import { ActionForbidden, BadRequest, OnEvent, URLHelper } from '../../base';
import {
  Models,
  TokenType,
  WorkspaceMemberStatus,
  WorkspaceRole,
} from '../../models';
import { Mailer } from '../mail';
import { NotificationService } from '../notification/service';
import { PermissionAccess } from '../permission';

export const ACCESS_LINK_DAYS = 7;

export type AccessRequestStatus =
  | 'pending'
  | 'approved'
  | 'completed'
  | 'declined';

export type AccessRequestInput = {
  workspaceId: string;
  email: string;
  name: string;
  reason?: string | null;
};

declare global {
  interface Events {
    /** La persona eligió su contraseña con un enlace que le llegó por correo. */
    'user.password.setByToken': { userId: string };
  }
}

/** Un pedido que no se puede cumplir; el mensaje se muestra tal cual. */
export const AccessRequestRefused = BadRequest;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class AccessRequestService {
  private readonly logger = new Logger(AccessRequestService.name);

  constructor(
    private readonly db: PrismaClient,
    private readonly models: Models,
    private readonly ac: PermissionAccess,
    private readonly mailer: Mailer,
    private readonly url: URLHelper,
    private readonly notifications: NotificationService
  ) {}

  /** Los espacios que aparecen en el formulario público. */
  async openWorkspaces() {
    const workspaces = await this.db.workspace.findMany({
      where: { enableAccessRequests: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
    return workspaces.map(w => ({ id: w.id, name: w.name || 'Kamayuq' }));
  }

  /**
   * Registra una solicitud. Siempre termina igual para quien la manda: no se
   * puede averiguar quién tiene cuenta ni quién ya pidió.
   */
  async submit(input: AccessRequestInput) {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    const reason = input.reason?.trim() || null;
    if (name.length < 2 || name.length > 100) {
      throw new AccessRequestRefused('Escribe tu nombre.');
    }
    if (!EMAIL.test(email) || email.length > 200) {
      throw new AccessRequestRefused('Ese correo no parece válido.');
    }
    if (reason && reason.length > 1000) {
      throw new AccessRequestRefused('El motivo es demasiado largo.');
    }
    const workspace = await this.db.workspace.findUnique({
      where: { id: input.workspaceId },
      select: { id: true, enableAccessRequests: true },
    });
    if (!workspace?.enableAccessRequests) {
      throw new AccessRequestRefused(
        'Ese espacio de trabajo no recibe solicitudes de acceso.'
      );
    }

    const user = await this.models.user.getUserByEmail(email);
    if (user) {
      const member = await this.models.workspaceUser.get(workspace.id, user.id);
      if (member?.status === WorkspaceMemberStatus.Accepted) {
        await this.mailer.trySend({
          name: 'AccessRequestHasAccess',
          to: email,
          props: {
            workspace: { $$workspaceId: workspace.id },
            url: this.url.link('/sign-in'),
          },
          metadata: {
            // Como mucho un aviso por hora a la misma persona.
            dedupeKey: `access-has-access:${workspace.id}:${email}:${hourBucket()}`,
          },
        });
        return;
      }
    }

    const active = await this.db.accessRequest.findFirst({
      where: {
        workspaceId: workspace.id,
        email,
        status: { in: ['pending', 'approved'] },
      },
      select: { id: true },
    });
    if (active) return;

    const request = await this.db.accessRequest.create({
      data: {
        workspaceId: workspace.id,
        email,
        name,
        reason,
        status: 'pending',
      },
    });
    this.logger.log(`Access request ${request.id} for ${workspace.id}`);

    await this.mailer.trySend({
      name: 'AccessRequestReceived',
      to: email,
      props: { name, workspace: { $$workspaceId: workspace.id } },
    });
    await this.notifyReviewers(request);
  }

  /**
   * Avisa a quienes pueden aprobar: admins del servidor y del espacio. A cada
   * uno le llega un mail y, en la app, un aviso en la campana (#73).
   */
  private async notifyReviewers(request: {
    id: string;
    workspaceId: string;
    name: string;
    email: string;
    reason: string | null;
  }) {
    const [serverAdmins, owner, admins] = await Promise.all([
      this.models.aiProviderIncident.adminEmails(),
      this.models.workspaceUser.getOwner(request.workspaceId).catch(() => null),
      this.models.workspaceUser.getAdmins(request.workspaceId),
    ]);
    const workspaceReviewers = new Set(
      [owner, ...admins].flatMap(user => (user?.email ? [user.email] : []))
    );
    const recipients = new Set([...serverAdmins, ...workspaceReviewers]);
    for (const to of recipients) {
      await this.mailer.trySend({
        name: 'AccessRequestReview',
        to,
        props: {
          workspace: { $$workspaceId: request.workspaceId },
          name: request.name,
          email: request.email,
          reason: request.reason,
          url: workspaceReviewers.has(to)
            ? this.url.link(`/workspace/${request.workspaceId}/settings`, {
                tab: 'workspace:members',
                scrollAnchor: 'access-requests',
              })
            : this.url.link('/admin/access-requests'),
        },
      });
      await this.notifyInApp(request, to, workspaceReviewers.has(to));
    }
  }

  private async notifyInApp(
    request: { id: string; workspaceId: string; name: string; email: string },
    to: string,
    isWorkspaceReviewer: boolean
  ) {
    try {
      const user = await this.models.user.getUserByEmail(to);
      if (!user) return;
      await this.notifications.createAccessRequestReview({
        userId: user.id,
        body: {
          workspaceId: request.workspaceId,
          accessRequestId: request.id,
          name: request.name,
          email: request.email,
          target: isWorkspaceReviewer ? 'workspace' : 'admin',
        },
      });
    } catch (err) {
      // El mail ya salió: un aviso que falla no frena la solicitud.
      this.logger.error(
        `Access request ${request.id} in-app notice failed`,
        err
      );
    }
  }

  /** Ya decidida: los avisos pendientes de los revisores quedan leídos. */
  private async closeNotices(id: string) {
    await this.notifications.readAccessRequestReviews(id).catch(err => {
      this.logger.error(`Access request ${id} notices not closed`, err);
    });
  }

  // ------------------------------------------------------------- revisión

  async isServerAdmin(userId: string) {
    return await this.models.userFeature.has(userId, 'administrator');
  }

  /** Admin del servidor, o dueño/administrador del espacio. */
  async canReview(userId: string, workspaceId: string) {
    if (await this.isServerAdmin(userId)) return true;
    return await this.ac
      .user(userId)
      .workspace(workspaceId)
      .can('Workspace.Users.Manage');
  }

  private async assertReview(userId: string, requestId: string) {
    const request = await this.db.accessRequest.findUnique({
      where: { id: requestId },
    });
    if (!request || !(await this.canReview(userId, request.workspaceId))) {
      throw new ActionForbidden();
    }
    return request;
  }

  /**
   * Solicitudes que la persona puede revisar: las de un espacio, o todas si es
   * admin del servidor y no pide un espacio.
   */
  async list(
    userId: string,
    filter: { workspaceId?: string | null; status?: AccessRequestStatus[] }
  ) {
    if (filter.workspaceId) {
      if (!(await this.canReview(userId, filter.workspaceId))) {
        throw new ActionForbidden();
      }
    } else if (!(await this.isServerAdmin(userId))) {
      throw new ActionForbidden();
    }
    return await this.db.accessRequest.findMany({
      where: {
        ...(filter.workspaceId ? { workspaceId: filter.workspaceId } : {}),
        ...(filter.status?.length ? { status: { in: filter.status } } : {}),
      },
      include: { workspace: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  /** Pasa la solicitud de un estado a otro, solo si sigue en el primero. */
  private async transition(
    id: string,
    from: AccessRequestStatus,
    data: { status: AccessRequestStatus; [key: string]: unknown }
  ) {
    const { count } = await this.db.accessRequest.updateMany({
      where: { id, status: from },
      data,
    });
    return count === 1;
  }

  async approve(reviewerId: string, id: string) {
    const request = await this.assertReview(reviewerId, id);
    const taken = await this.transition(id, 'pending', {
      status: 'approved',
      decidedBy: reviewerId,
      decidedAt: new Date(),
    });
    if (!taken) {
      throw new AccessRequestRefused('Esa solicitud ya fue decidida.');
    }

    try {
      let user = await this.models.user.getUserByEmail(request.email);
      user ??= await this.models.user.create({
        email: request.email,
        name: request.name,
        registered: true,
      });
      await this.models.workspaceUser.set(
        request.workspaceId,
        user.id,
        WorkspaceRole.Collaborator,
        {
          status: WorkspaceMemberStatus.Accepted,
          inviterId: reviewerId,
        }
      );

      // Con contraseña ya puede entrar: la solicitud queda completa.
      const done = !!user.password;
      await this.db.accessRequest.update({
        where: { id },
        data: { userId: user.id, ...(done ? { status: 'completed' } : {}) },
      });
      await this.sendApproved({ ...request, userId: user.id }, done);
      await this.closeNotices(id);
      this.logger.log(`Access request ${id} approved by ${reviewerId}`);
      return true;
    } catch (err) {
      // Que se pueda volver a intentar.
      await this.db.accessRequest.update({
        where: { id },
        data: { status: 'pending', decidedBy: null, decidedAt: null },
      });
      throw err;
    }
  }

  private async sendApproved(
    request: {
      email: string;
      name: string;
      workspaceId: string;
      userId: string;
    },
    hasPassword: boolean
  ) {
    let url = this.url.link(`/workspace/${request.workspaceId}/all`);
    let linkDays: number | null = null;
    if (!hasPassword) {
      const token = await this.models.verificationToken.create(
        TokenType.ChangePassword,
        request.userId,
        ACCESS_LINK_DAYS * 24 * 60 * 60
      );
      url = this.url.link('/auth/setPassword', {
        userId: request.userId,
        token,
      });
      linkDays = ACCESS_LINK_DAYS;
    }
    return await this.mailer.trySend({
      name: 'AccessRequestApproved',
      to: request.email,
      props: {
        name: request.name,
        workspace: { $$workspaceId: request.workspaceId },
        url,
        linkDays,
      },
    });
  }

  async decline(reviewerId: string, id: string) {
    const request = await this.assertReview(reviewerId, id);
    const taken = await this.transition(id, 'pending', {
      status: 'declined',
      decidedBy: reviewerId,
      decidedAt: new Date(),
    });
    if (!taken) {
      throw new AccessRequestRefused('Esa solicitud ya fue decidida.');
    }
    await this.mailer.trySend({
      name: 'AccessRequestDeclined',
      to: request.email,
      props: {
        name: request.name,
        workspace: { $$workspaceId: request.workspaceId },
      },
    });
    await this.closeNotices(id);
    this.logger.log(`Access request ${id} declined by ${reviewerId}`);
    return true;
  }

  /** Manda de nuevo el enlace para elegir la contraseña (uno nuevo). */
  async resend(reviewerId: string, id: string) {
    const request = await this.assertReview(reviewerId, id);
    if (request.status !== 'approved' || !request.userId) {
      throw new AccessRequestRefused(
        'Esa solicitud no está esperando que la persona elija su contraseña.'
      );
    }
    await this.sendApproved({ ...request, userId: request.userId }, false);
    return true;
  }

  // ------------------------------------------------------- primer ingreso

  @OnEvent('user.password.setByToken')
  async onPasswordSet({ userId }: Events['user.password.setByToken']) {
    const request = await this.db.accessRequest.findFirst({
      where: { userId, status: 'approved' },
      select: { id: true },
    });
    if (!request) return;
    // El enlace le llegó a ese correo: abrirlo prueba que es suyo.
    await this.models.user.update(userId, { emailVerifiedAt: new Date() });
    await this.db.accessRequest.updateMany({
      where: { userId, status: 'approved' },
      data: { status: 'completed' },
    });
    this.logger.log(`Access request ${request.id} completed`);
  }
}

function hourBucket() {
  return Math.floor(Date.now() / (60 * 60 * 1000));
}
