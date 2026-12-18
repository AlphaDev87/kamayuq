import { cssVarV2 } from '@toeverything/theme/v2';
import { style } from '@vanilla-extract/css';

// same width as the title (doc-title.ts: .doc-title-container)
export const coverRow = style({
  boxSizing: 'border-box',
  width: '100%',
  maxWidth: 'var(--affine-editor-width)',
  margin: '24px auto 0',
  padding: '0 var(--affine-editor-side-padding, 24px)',
});

export const cover = style({
  position: 'relative',
  width: '100%',
  height: 200,
  borderRadius: 8,
  overflow: 'hidden',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  '@media': {
    print: { display: 'none' },
  },
});

export const coverImage = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
});

export const coverActions = style({
  position: 'absolute',
  right: 12,
  bottom: 12,
  display: 'flex',
  gap: 6,
  opacity: 0,
  transition: 'opacity 0.15s',
  selectors: {
    [`${cover}:hover &, &:focus-within`]: { opacity: 1 },
  },
});

export const coverButton = style({
  fontSize: 12,
  padding: '4px 8px',
  borderRadius: 4,
  border: 'none',
  cursor: 'pointer',
  background: cssVarV2.layer.background.primary,
  color: cssVarV2.text.secondary,
  boxShadow: 'var(--affine-shadow-1)',
  ':hover': { color: cssVarV2.text.primary },
});

export const addCover = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  padding: 4,
  border: 'none',
  borderRadius: 4,
  background: 'transparent',
  cursor: 'pointer',
  fontSize: 12,
  color: cssVarV2.text.secondary,
  // shown when hovering the icon row or the title, as in Notion
  opacity: 0,
  transition: 'opacity 0.15s',
  ':hover': { background: cssVarV2.layer.background.hoverOverlay },
  selectors: {
    '.doc-icon-container:hover &, .doc-icon-container:has(+ * .doc-title-container:hover) &, &:focus-visible, &[data-state="open"]':
      { opacity: 1 },
  },
  '@media': {
    print: { display: 'none' },
  },
});

export const swatches = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, 48px)',
  gap: 6,
  padding: '4px 8px 8px',
});

export const swatch = style({
  width: 48,
  height: 32,
  borderRadius: 4,
  border: 'none',
  cursor: 'pointer',
});
