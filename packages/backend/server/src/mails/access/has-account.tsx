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

export type AccessRequestHasAccessProps = {
  workspace: WorkspaceProps;
  url: string;
};

export default function AccessRequestHasAccess(
  props: AccessRequestHasAccessProps
) {
  return (
    <Template>
      <Title>Ya tienes acceso</Title>
      <Content>
        <P>
          Alguien pidió acceso a <Workspace {...props.workspace} /> con este
          correo, pero ya tienes una cuenta con acceso. Puedes entrar
          directamente.
        </P>
        <P>
          Si olvidaste tu contraseña, puedes recuperarla desde la pantalla de
          ingreso.
        </P>
        <Button href={props.url}>Entrar a Kamayuq</Button>
      </Content>
    </Template>
  );
}

AccessRequestHasAccess.PreviewProps = {
  workspace: TEST_WORKSPACE,
  url: 'https://app.affine.pro',
};
