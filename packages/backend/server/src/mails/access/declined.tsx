import { TEST_WORKSPACE } from '../common';
import {
  Content,
  P,
  Template,
  Title,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type AccessRequestDeclinedProps = {
  name: string;
  workspace: WorkspaceProps;
};

export default function AccessRequestDeclined(
  props: AccessRequestDeclinedProps
) {
  return (
    <Template>
      <Title>Sobre tu solicitud de acceso</Title>
      <Content>
        <P>Hola, {props.name}:</P>
        <P>
          Revisamos tu solicitud de acceso a <Workspace {...props.workspace} />{' '}
          y por ahora no fue aprobada.
        </P>
        <P>Si crees que es un error, escríbele a quien te invitó.</P>
      </Content>
    </Template>
  );
}

AccessRequestDeclined.PreviewProps = {
  name: 'Ana',
  workspace: TEST_WORKSPACE,
};
