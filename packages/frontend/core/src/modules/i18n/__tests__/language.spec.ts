import { describe, expect, test, vi } from 'vitest';

vi.mock('@affine/component', () => ({ notify: vi.fn() }));

import { browserLanguage, normalizeLanguage } from '../entities/i18n';

describe('idioma inicial', () => {
  test('toma el primer idioma del navegador que la app tiene', () => {
    expect(normalizeLanguage(browserLanguage(['es-AR', 'en-US']))).toBe('es');
    expect(normalizeLanguage(browserLanguage(['fr-FR', 'es-CL']))).toBe('es');
    expect(normalizeLanguage(browserLanguage(['en-GB', 'es']))).toBe('en');
  });

  test('sin un idioma del navegador que la app tenga, usa inglés', () => {
    expect(normalizeLanguage(browserLanguage(['fr-FR', 'de']))).toBe('en');
    expect(normalizeLanguage(browserLanguage([]))).toBe('en');
  });

  test('un idioma guardado de antes se lleva a uno que la app tiene', () => {
    expect(normalizeLanguage('es-AR')).toBe('es');
    expect(normalizeLanguage('fr')).toBe('en');
  });
});
