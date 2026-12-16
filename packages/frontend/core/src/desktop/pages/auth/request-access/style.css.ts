import { cssVar } from '@toeverything/theme';
import { cssVarV2 } from '@toeverything/theme/v2';
import { style } from '@vanilla-extract/css';

// Kamayuq (#35): formulario público de solicitud de acceso.

export const field = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  marginBottom: '20px',
  fontSize: cssVar('fontSm'),
  fontWeight: 600,
  lineHeight: '22px',
  color: cssVar('textSecondaryColor'),
});

export const control = style({
  width: '100%',
  padding: '8px 10px',
  borderRadius: '8px',
  border: `1px solid ${cssVarV2('layer/insideBorder/border')}`,
  background: cssVarV2('layer/background/primary'),
  color: cssVarV2('text/primary'),
  fontSize: cssVar('fontBase'),
  fontFamily: 'inherit',
  selectors: {
    '&:focus': {
      outline: 'none',
      borderColor: cssVarV2('button/primary'),
    },
  },
});

export const textarea = style([
  control,
  { minHeight: '80px', resize: 'vertical' },
]);

export const hint = style({
  fontSize: cssVar('fontXs'),
  color: cssVarV2('text/secondary'),
});

export const error = style({
  fontSize: cssVar('fontSm'),
  color: cssVarV2('status/error'),
  marginBottom: '12px',
});

export const text = style({
  fontSize: cssVar('fontBase'),
  color: cssVarV2('text/primary'),
  lineHeight: 1.6,
  marginBottom: '16px',
});

export const back = style({
  display: 'inline-block',
  marginTop: '16px',
  fontSize: cssVar('fontSm'),
  color: cssVarV2('text/link'),
});
