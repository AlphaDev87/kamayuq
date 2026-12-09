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

export type TeamBecomeAdminProps = {
  workspace: WorkspaceProps;
  url: string;
};

export default function TeamBecomeAdmin(props: TeamBecomeAdminProps) {
  const { workspace, url } = props;
  return (
    <Template>
      <Title>Ahora eres administrador</Title>
      <Content>
        <P>
          Ahora eres administrador de <Workspace {...workspace} />. Como
          administrador, puedes ayudar al propietario a gestionar los miembros
          de este espacio de trabajo.
        </P>
        <Button href={url}>Ir al espacio de trabajo</Button>
      </Content>
    </Template>
  );
}

TeamBecomeAdmin.PreviewProps = {
  workspace: TEST_WORKSPACE,
  role: 'admin',
  url: 'https://app.affine.pro',
};
