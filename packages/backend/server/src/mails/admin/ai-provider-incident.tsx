import { Bold, Button, Content, P, Template, Title } from '../components';

export type AiProviderIncidentProps = {
  provider: string;
  model: string | null;
  field: string | null;
  tool: string | null;
  autoFixed: boolean;
  detail: string;
  url: string;
};

/** Kamayuq (#33): aviso a los administradores cuando el proveedor de IA rechaza un pedido. */
export default function AiProviderIncident(props: AiProviderIncidentProps) {
  const where = [props.provider, props.model].filter(Boolean).join(' · ');
  return (
    <Template>
      <Title>
        {props.autoFixed
          ? 'La IA se corrigió sola'
          : 'La IA necesita una corrección'}
      </Title>
      <Content>
        {props.autoFixed ? (
          <P>
            <Bold>{where}</Bold> dejó de aceptar el campo{' '}
            <Bold>{props.field ?? ''}</Bold>
            {props.tool ? ` en la herramienta ${props.tool}` : ''}. Kamayuq lo
            quitó y reintentó el pedido: las personas no vieron el error. Hay
            que actualizar el código para que la corrección quede fija.
          </P>
        ) : (
          <P>
            <Bold>{where}</Bold> rechazó la estructura de un pedido y Kamayuq no
            pudo corregirlo solo. Quien usó la IA vio un error. Hay que
            actualizar el código con el detalle de abajo.
          </P>
        )}
        <P>{props.detail}</P>
        <Button href={props.url}>Ver incidentes</Button>
      </Content>
    </Template>
  );
}

AiProviderIncident.PreviewProps = {
  provider: 'gemini',
  model: 'gemini-3.7-flash',
  field: 'exclusiveMinimum',
  tool: 'doc_canvas_read',
  autoFixed: true,
  detail:
    'Invalid JSON payload received. Unknown name "exclusiveMinimum" at \'tools[0].function_declarations[1].parameters\': Cannot find field.',
  url: 'https://staging.kamayuq.com.ar/admin/settings',
} satisfies AiProviderIncidentProps;
