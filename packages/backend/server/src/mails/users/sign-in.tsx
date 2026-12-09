import {
  Button,
  Content,
  OnelineCodeBlock,
  P,
  SecondaryText,
  Template,
  Title,
} from '../components';

export type SignInProps = {
  url: string;
  otp: string;
  serverName?: string;
};

export default function SignIn(props: SignInProps) {
  return (
    <Template>
      <Title>{`Inicia sesión en ${props.serverName ?? 'Kamayuq'}`}</Title>
      <Content>
        <P>Estás iniciando sesión en Kamayuq. Este es tu código:</P>
        <OnelineCodeBlock>{props.otp}</OnelineCodeBlock>
        <P>También puedes entrar directamente con este enlace:</P>
        <Button href={props.url}>Iniciar sesión con el enlace</Button>
        <P>
          <SecondaryText>
            El código y el enlace vencen en 30 minutos.
          </SecondaryText>
        </P>
      </Content>
    </Template>
  );
}

SignIn.PreviewProps = {
  url: 'https://app.affine.pro/magic-link?token=123456&email=test@test.com',
  otp: '123456',
};
