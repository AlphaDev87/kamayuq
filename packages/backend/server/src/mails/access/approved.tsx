import { TEST_WORKSPACE } from '../common';
import {
  Bold,
  Button,
  Content,
  P,
  Template,
  Title,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type AccessRequestApprovedProps = {
  name: string;
  workspace: WorkspaceProps;
  url: string;
  /** Días que dura el enlace para crear la contraseña; sin él, ya tiene cuenta. */
  linkDays?: number | null;
};

export default function AccessRequestApproved(
  props: AccessRequestApprovedProps
) {
  const { name, workspace, url, linkDays } = props;
  return (
    <Template>
      <Title>Aprobaron tu acceso</Title>
      <Content>
        <P>Hola, {name}:</P>
        <P>
          Aprobaron tu solicitud de acceso a <Workspace {...workspace} />.
        </P>
        {linkDays ? (
          <>
            <P>
              Elige tu contraseña para entrar. El enlace vence en{' '}
              <Bold>
                {linkDays} {linkDays === 1 ? 'día' : 'días'}
              </Bold>
              .
            </P>
            <Button href={url}>Elegir mi contraseña</Button>
          </>
        ) : (
          <>
            <P>Ya puedes entrar con tu cuenta.</P>
            <Button href={url}>Entrar a Kamayuq</Button>
          </>
        )}
      </Content>
    </Template>
  );
}

AccessRequestApproved.PreviewProps = {
  name: 'Ana',
  workspace: TEST_WORKSPACE,
  url: 'https://app.affine.pro',
  linkDays: 7,
};
