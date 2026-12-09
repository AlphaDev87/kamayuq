import { TEST_WORKSPACE } from '../common';
import {
  Content,
  P,
  Template,
  Title,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type OwnershipReceivedProps = {
  workspace: WorkspaceProps;
};

export default function OwnershipReceived(props: OwnershipReceivedProps) {
  const { workspace } = props;

  return (
    <Template>
      <Title>¡Ahora eres propietario de un espacio de trabajo!</Title>
      <Content>
        <P>
          Te asignaron como propietario de <Workspace {...workspace} />. Como
          propietario, tienes control total sobre este espacio de trabajo.
        </P>
      </Content>
    </Template>
  );
}

OwnershipReceived.PreviewProps = {
  workspace: TEST_WORKSPACE,
};
