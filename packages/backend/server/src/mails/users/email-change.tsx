import { Bold, Button, Content, P, Template, Title } from '../components';

export type ChangeEmailProps = {
  url: string;
};

export default function ChangeEmail(props: ChangeEmailProps) {
  return (
    <Template>
      <Title>Verifica tu correo actual de Kamayuq</Title>
      <Content>
        <P>
          Pediste cambiar el correo de tu cuenta de Kamayuq.
          <br />
          Para seguir, haz clic en el enlace de verificación.
        </P>
        <P>
          El enlace vence en <Bold>30 minutos</Bold>.
        </P>
        <Button href={props.url}>Verificar y elegir un correo nuevo</Button>
      </Content>
    </Template>
  );
}

ChangeEmail.PreviewProps = {
  url: 'https://app.affine.pro',
};
