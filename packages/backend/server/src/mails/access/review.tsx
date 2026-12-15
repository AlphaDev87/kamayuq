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

export type AccessRequestReviewProps = {
  workspace: WorkspaceProps;
  name: string;
  email: string;
  reason?: string | null;
  url: string;
};

export default function AccessRequestReview(props: AccessRequestReviewProps) {
  const { workspace, name, email, reason, url } = props;
  return (
    <Template>
      <Title>
        Solicitud de acceso a <Workspace {...workspace} size={24} />
      </Title>
      <Content>
        <P>
          <Bold>{name}</Bold> ({email}) pidió acceso a{' '}
          <Workspace {...workspace} />.
        </P>
        {reason ? <P>Motivo: {reason}</P> : null}
        <P>Puedes aprobarla o rechazarla.</P>
        <Button href={url}>Revisar la solicitud</Button>
      </Content>
    </Template>
  );
}

AccessRequestReview.PreviewProps = {
  workspace: TEST_WORKSPACE,
  name: 'Ana Pérez',
  email: 'ana@example.com',
  reason: 'Me invitó Juan para el proyecto de huertas.',
  url: 'https://app.affine.pro',
};
