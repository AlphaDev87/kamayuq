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

export type TeamBecomeCollaboratorProps = {
  workspace: WorkspaceProps;
  url: string;
};

export default function TeamBecomeCollaborator(
  props: TeamBecomeCollaboratorProps
) {
  const { workspace, url } = props;

  return (
    <Template>
      <Title>Cambió tu rol en un espacio de trabajo</Title>
      <Content>
        <P>
          Tu rol en <Workspace {...workspace} /> ahora es colaborador. Puedes
          seguir colaborando en este espacio de trabajo.
        </P>
        <Button href={url}>Ir al espacio de trabajo</Button>
      </Content>
    </Template>
  );
}

TeamBecomeCollaborator.PreviewProps = {
  workspace: TEST_WORKSPACE,
  role: 'admin',
  url: 'https://app.affine.pro',
};
