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

export type CommentProps = {
  user: UserProps;
  doc: DocProps;
};

export function Comment(props: CommentProps) {
  const { user, doc } = props;
  return (
    <Template>
      <Title>Tienes un comentario nuevo</Title>
      <Content>
        <P>
          <User {...user} /> comentó en <Doc {...doc} />.
        </P>
        <Button href={doc.url}>Ver el comentario</Button>
      </Content>
    </Template>
  );
}

Comment.PreviewProps = {
  user: TEST_USER,
  doc: TEST_DOC,
};
