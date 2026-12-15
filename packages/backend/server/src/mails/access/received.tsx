import { TEST_WORKSPACE } from '../common';
import {
  Content,
  P,
  Template,
  Title,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type AccessRequestReceivedProps = {
  name: string;
  workspace: WorkspaceProps;
};

export default function AccessRequestReceived(
  props: AccessRequestReceivedProps
) {
  return (
    <Template>
      <Title>Recibimos tu solicitud</Title>
      <Content>
        <P>Hola, {props.name}:</P>
        <P>
          Recibimos tu solicitud de acceso a <Workspace {...props.workspace} />.
          El equipo la va a revisar y te avisamos a este mismo correo.
        </P>
      </Content>
    </Template>
  );
}

AccessRequestReceived.PreviewProps = {
  name: 'Ana',
  workspace: TEST_WORKSPACE,
};
