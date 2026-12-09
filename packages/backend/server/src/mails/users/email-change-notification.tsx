import { Content, Name, P, Template, Title } from '../components';

export type ChangeEmailNotificationProps = {
  to: string;
};

export default function ChangeEmailNotification(
  props: ChangeEmailNotificationProps
) {
  return (
    <Template>
      <Title>Cambiamos tu correo de Kamayuq</Title>
      <Content>
        <P>
          Como lo pediste, cambiamos tu correo. La próxima vez, inicia sesión
          con <Name>{props.to}</Name>.
        </P>
      </Content>
    </Template>
  );
}

ChangeEmailNotification.PreviewProps = {
  to: 'test@affine.pro',
};
