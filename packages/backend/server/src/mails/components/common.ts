import type { CSSProperties } from 'react';

export const BasicTextStyle: CSSProperties = {
  fontSize: '15px',
  fontWeight: '400',
  lineHeight: '24px',
  // Kamayuq (guía de marca): Alegreya en los mails, con la fuente del sistema
  // de respaldo porque no todos los clientes de correo cargan fuentes web.
  fontFamily:
    "Alegreya, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  marginTop: '24px',
  marginBottom: '0',
  color: '#141414',
};
