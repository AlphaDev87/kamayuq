import { TEST_WORKSPACE } from '../common';
import {
  Content,
  P,
  Template,
  Title,
  Workspace,
  type WorkspaceProps,
} from '../components';

export type MemberRemovedProps = {
  workspace: WorkspaceProps;
};

export default function MemberRemoved(props: MemberRemovedProps) {
  const { workspace } = props;
  return (
    <Template>
      <Title>Ya no tienes acceso a un espacio de trabajo</Title>
      <Content>
        <P>
          Te quitaron de <Workspace {...workspace} />. Ya no tienes acceso a
          este espacio de trabajo.
        </P>
      </Content>
    </Template>
  );
}

MemberRemoved.PreviewProps = {
  workspace: TEST_WORKSPACE,
};
