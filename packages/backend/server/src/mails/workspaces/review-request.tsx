import { TEST_USER, TEST_WORKSPACE } from '../common';
import {
  Button,
  Content,
  P,
  Template,
  Title,
  User,
  type UserProps,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type LinkInvitationReviewRequestProps = {
  workspace: WorkspaceProps;
  user: UserProps;
  url: string;
};

export default function LinkInvitationReviewRequest(
  props: LinkInvitationReviewRequestProps
) {
  const { workspace, user, url } = props;
  return (
    <Template>
      <Title>
        Solicitud para unirse a <Workspace {...workspace} size={24} />
      </Title>
      <Content>
        <P>
          <User {...user} /> pidió unirse a <Workspace {...workspace} />.
          <br />
          Como propietario o administrador, puedes aprobar o rechazar la
          solicitud.
        </P>
        <Button href={url}>Revisar la solicitud</Button>
      </Content>
    </Template>
  );
}

LinkInvitationReviewRequest.PreviewProps = {
  workspace: TEST_WORKSPACE,
  user: TEST_USER,
  url: 'https://app.affine.pro',
};
