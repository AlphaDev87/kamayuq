import { TEST_DOC, TEST_USER } from '../common';
import {
  Button,
  Content,
  Doc,
  type DocProps,
  P,
  Template,
  Title,
  User,
  type UserProps,
} from '../components';

export type MentionProps = {
  user: UserProps;
  doc: DocProps;
};

export function Mention(props: MentionProps) {
  const { user, doc } = props;
  return (
    <Template>
      <Title>¡Te mencionaron!</Title>
      <Content>
        <P>
          <User {...user} /> te mencionó en <Doc {...doc} />.
        </P>
        <Button href={doc.url}>Abrir el documento</Button>
      </Content>
    </Template>
  );
}

Mention.PreviewProps = {
  user: TEST_USER,
  doc: TEST_DOC,
};
