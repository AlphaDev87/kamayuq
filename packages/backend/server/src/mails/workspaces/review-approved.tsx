import { TEST_WORKSPACE } from '../common';
import {
  Button,
  Content,
  P,
  Template,
  Title,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type LinkInvitationApprovedProps = {
  workspace: WorkspaceProps;
  url: string;
};

export default function LinkInvitationApproved(
  props: LinkInvitationApprovedProps
) {
  const { workspace, url } = props;
  return (
    <Template>
      <Title>¡Bienvenido al espacio de trabajo!</Title>
      <Content>
        <P>
          Aceptaron tu solicitud para unirte a <Workspace {...workspace} />. Ya
          puedes entrar y colaborar con los demás miembros.
        </P>
      </Content>
      <Button href={url}>Abrir el espacio de trabajo</Button>
    </Template>
  );
}

LinkInvitationApproved.PreviewProps = {
  workspace: TEST_WORKSPACE,
  url: 'https://app.affine.pro',
};
