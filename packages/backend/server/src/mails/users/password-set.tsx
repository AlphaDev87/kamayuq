import { Bold, Button, Content, P, Template, Title } from '../components';

export type SetPasswordProps = {
  url: string;
};

export default function SetPassword(props: SetPasswordProps) {
  return (
    <Template>
      <Title>Elige tu contraseña de Kamayuq</Title>
      <Content>
        <P>
          Haz clic en el botón para elegir tu contraseña. El enlace vence en{' '}
          <Bold>30 minutos</Bold>.
        </P>
        <Button href={props.url}>Iniciar sesión en Kamayuq</Button>
      </Content>
    </Template>
  );
}

SetPassword.PreviewProps = {
  url: 'https://app.affine.pro',
};
