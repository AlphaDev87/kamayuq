import { Bold, Button, Content, P, Template, Title } from '../components';

export type ChangePasswordProps = {
  url: string;
};

export default function ChangePassword(props: ChangePasswordProps) {
  return (
    <Template>
      <Title>Cambia tu contraseña de Kamayuq</Title>
      <Content>
        <P>
          Haz clic en el botón para elegir una contraseña nueva. El enlace vence
          en <Bold>30 minutos</Bold>.
        </P>
        <Button href={props.url}>Elegir contraseña nueva</Button>
      </Content>
    </Template>
  );
}

ChangePassword.PreviewProps = {
  url: 'https://app.affine.pro',
};
