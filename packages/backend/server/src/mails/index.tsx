import { type ComponentType, createElement } from 'react';

import {
  AccessRequestApproved,
  AccessRequestDeclined,
  AccessRequestHasAccess,
  AccessRequestReceived,
  AccessRequestReview,
} from './access';
import AiProviderIncident from './admin/ai-provider-incident';
import { LogoAttachment } from './components/logo';
import { Comment, CommentMention, Mention } from './docs';
import { render } from './render';
import { TeamBecomeAdmin, TeamBecomeCollaborator } from './teams';
import TestMail from './test-mail';
import {
  ChangeEmail,
  ChangeEmailNotification,
  ChangePassword,
  SetPassword,
  SignIn,
  SignUp,
  VerifyChangeEmail,
  VerifyEmail,
} from './users';
import {
  Invitation,
  InvitationAccepted,
  LinkInvitationApproved,
  LinkInvitationReviewDeclined,
  LinkInvitationReviewRequest,
  MemberLeave,
  MemberRemoved,
  OwnershipReceived,
  OwnershipTransferred,
} from './workspaces';

type EmailContent = {
  subject: string;
  html: string;
  attachments: (typeof LogoAttachment)[];
};

type Props<T> = T extends ComponentType<infer P> ? P : never;
export type EmailRenderer<Props> = (props: Props) => Promise<EmailContent>;

function make<T extends ComponentType<any>>(
  Component: T,
  subject: string | ((props: Props<T>) => string)
): EmailRenderer<Props<T>> {
  return async props => {
    if (!props && env.testing) {
      // @ts-expect-error test only
      props = Component.PreviewProps;
    }
    return {
      subject: typeof subject === 'function' ? subject(props) : subject,
      html: await render(createElement(Component, props)),
      attachments: [LogoAttachment],
    };
  };
}

export const Renderers = {
  //#region Test
  TestMail: make(TestMail, 'Mail de prueba de Kamayuq'),
  //#endregion

  //#region User
  SignIn: make(SignIn, 'Inicia sesión en Kamayuq'),
  SignUp: make(SignUp, 'Tu cuenta de Kamayuq te espera'),
  SetPassword: make(SetPassword, 'Elige tu contraseña de Kamayuq'),
  ChangePassword: make(ChangePassword, 'Cambia tu contraseña de Kamayuq'),
  VerifyEmail: make(VerifyEmail, 'Verifica tu correo'),
  ChangeEmail: make(ChangeEmail, 'Cambia tu correo'),
  VerifyChangeEmail: make(VerifyChangeEmail, 'Verifica tu nuevo correo'),
  EmailChanged: make(
    ChangeEmailNotification,
    'Cambiamos el correo de tu cuenta'
  ),
  //#endregion

  //#region Workspace
  MemberInvitation: make(
    Invitation,
    'Te invitaron a un espacio de trabajo en Kamayuq'
  ),
  MemberAccepted: make(
    InvitationAccepted,
    'Aceptaron tu invitación al espacio de trabajo'
  ),
  MemberLeave: make(MemberLeave, 'Un miembro dejó el espacio de trabajo'),
  LinkInvitationReviewRequest: make(
    LinkInvitationReviewRequest,
    'Nueva solicitud para unirse a un espacio de trabajo'
  ),
  LinkInvitationApprove: make(
    LinkInvitationApproved,
    'Aprobaron tu solicitud para unirte a un espacio de trabajo'
  ),
  LinkInvitationDecline: make(
    LinkInvitationReviewDeclined,
    'Rechazaron tu solicitud para unirte a un espacio de trabajo'
  ),
  MemberRemoved: make(MemberRemoved, 'Te quitaron de un espacio de trabajo'),
  OwnershipTransferred: make(
    OwnershipTransferred,
    'Transferiste la propiedad de un espacio de trabajo'
  ),
  OwnershipReceived: make(
    OwnershipReceived,
    'Ahora eres propietario de un espacio de trabajo'
  ),
  //#endregion

  //#region Access requests (Kamayuq #35)
  AccessRequestReceived: make(
    AccessRequestReceived,
    'Recibimos tu solicitud de acceso a Kamayuq'
  ),
  AccessRequestReview: make(
    AccessRequestReview,
    props => `Nueva solicitud de acceso: ${props.name}`
  ),
  AccessRequestApproved: make(
    AccessRequestApproved,
    'Aprobaron tu acceso a Kamayuq'
  ),
  AccessRequestDeclined: make(
    AccessRequestDeclined,
    'Sobre tu solicitud de acceso a Kamayuq'
  ),
  AccessRequestHasAccess: make(
    AccessRequestHasAccess,
    'Ya tienes acceso a Kamayuq'
  ),
  //#endregion

  //#region Doc
  Mention: make(Mention, 'Te mencionaron en Kamayuq'),
  Comment: make(Comment, 'Nuevo comentario en Kamayuq'),
  CommentMention: make(CommentMention, 'Te mencionaron en un comentario'),
  //#endregion

  //#region Admin
  AiProviderIncident: make(AiProviderIncident, props =>
    props.autoFixed
      ? 'Kamayuq: la IA se corrigió sola'
      : 'Kamayuq: la IA necesita una corrección'
  ),
  //#endregion

  //#region Team (roles)
  TeamBecomeAdmin: make(
    TeamBecomeAdmin,
    'Ahora eres administrador de un espacio de trabajo'
  ),
  TeamBecomeCollaborator: make(
    TeamBecomeCollaborator,
    'Cambió tu rol en un espacio de trabajo'
  ),
  //#endregion
} as const;

export type MailName = keyof typeof Renderers;
export type MailProps<T extends MailName> = Parameters<
  (typeof Renderers)[T]
>[0];
