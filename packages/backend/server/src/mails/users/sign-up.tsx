import {
  Button,
  Content,
  OnelineCodeBlock,
  P,
  SecondaryText,
  Template,
  Title,
} from '../components';

export type SignUpProps = {
  url: string;
  otp: string;
  serverName?: string;
};

export default function SignUp(props: SignUpProps) {
  return (
    <Template>
      <Title>{`Regístrate en ${props.serverName ?? 'Kamayuq'}`}</Title>
      <Content>
        <P>Te estás registrando en Kamayuq. Este es tu código:</P>
        <OnelineCodeBlock>{props.otp}</OnelineCodeBlock>
        <P>También puedes registrarte directamente con este enlace:</P>
        <Button href={props.url}>Registrarme con el enlace</Button>
        <P>
          <SecondaryText>
            El código y el enlace vencen en 30 minutos.
          </SecondaryText>
        </P>
      </Content>
    </Template>
  );
}

SignUp.PreviewProps = {
  url: 'https://app.affine.pro/magic-link?token=123456&email=test@test.com',
  otp: '123456',
};
