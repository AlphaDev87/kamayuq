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

export type CommentMentionProps = {
  user: UserProps;
  doc: DocProps;
};

export function CommentMention(props: CommentMentionProps) {
  const { user, doc } = props;
  return (
    <Template>
      <Title>Te mencionaron en un comentario</Title>
      <Content>
        <P>
          <User {...user} /> te mencionó en un comentario en <Doc {...doc} />.
        </P>
        <Button href={doc.url}>Ver el comentario</Button>
      </Content>
    </Template>
  );
}

CommentMention.PreviewProps = {
  user: TEST_USER,
  doc: TEST_DOC,
};
