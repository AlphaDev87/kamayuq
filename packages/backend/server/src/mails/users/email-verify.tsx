import { Bold, Button, Content, P, Template, Title } from '../components';

export type VerifyEmailProps = {
  url: string;
};

export default function VerifyEmail(props: VerifyEmailProps) {
  return (
    <Template>
      <Title>Verifica tu correo</Title>
      <Content>
        <P>
          Pediste verificar el correo de tu cuenta de Kamayuq.
          <br />
          Para terminar, haz clic en el enlace de verificación.
        </P>
        <P>
          El enlace vence en <Bold>30 minutos</Bold>.
        </P>
        <Button href={props.url}>Verificar mi correo</Button>
      </Content>
    </Template>
  );
}

VerifyEmail.PreviewProps = {
  url: 'https://app.affine.pro',
};
