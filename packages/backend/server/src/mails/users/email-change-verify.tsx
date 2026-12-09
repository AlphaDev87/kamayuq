import { Button, Content, P, Template, Title } from '../components';

export type VerifyChangeEmailProps = {
  url: string;
};

export default function VerifyChangeEmail(props: VerifyChangeEmailProps) {
  return (
    <Template>
      <Title>Verifica tu nuevo correo</Title>
      <Content>
        <P>
          Pediste cambiar el correo de tu cuenta de Kamayuq. Para terminar, haz
          clic en el enlace de verificación. El enlace vence en 30 minutos.
        </P>
        <Button href={props.url}>Verificar el nuevo correo</Button>
      </Content>
    </Template>
  );
}

VerifyChangeEmail.PreviewProps = {
  url: 'https://app.affine.pro',
};
