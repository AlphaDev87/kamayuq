// Kamayuq: el español tiene que estar al 100 % (#19). Falla si a es.json le falta un texto de
// en.json, si tiene uno vacío o de más, o si una traducción perdió un marcador ({{x}}, <1>, $t(…)).
import { describe, expect, test } from 'vitest';

import en from '../resources/en.json';
import es from '../resources/es.json';

const ingles: Record<string, string> = en;
const espanol: Record<string, string> = es;

function marcadores(texto: string) {
  return (texto.match(/\{\{[^}]+\}\}|<\/?\d+\/?>|\$t\([^)]+\)/g) ?? []).sort();
}

describe('es.json', () => {
  test('tiene todos los textos de en.json', () => {
    const faltan = Object.keys(ingles).filter(clave => !(clave in espanol));
    expect(faltan).toEqual([]);
  });

  test('no tiene textos vacíos', () => {
    const vacios = Object.keys(espanol).filter(
      clave => espanol[clave].trim() === ''
    );
    expect(vacios).toEqual([]);
  });

  test('no tiene textos que en.json ya no tiene', () => {
    const sobran = Object.keys(espanol).filter(clave => !(clave in ingles));
    expect(sobran).toEqual([]);
  });

  test('conserva los marcadores de cada texto', () => {
    const distintos = Object.keys(ingles)
      .filter(clave => clave in espanol)
      .filter(
        clave =>
          marcadores(ingles[clave]).join(' ') !==
          marcadores(espanol[clave]).join(' ')
      );
    expect(distintos).toEqual([]);
  });
});
