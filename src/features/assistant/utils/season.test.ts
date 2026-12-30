import { describe, expect, it } from 'vitest';
import { seasonOf } from './season';

describe('temporada del personaje', () => {
  it('navideño del 20 de noviembre al 25 de diciembre', () => {
    expect(seasonOf(new Date(2026, 10, 20))).toBe('christmas');
    expect(seasonOf(new Date(2026, 11, 25))).toBe('christmas');
  });

  it('de Año Nuevo 2027 del 26 de diciembre de 2026 al 6 de enero de 2027', () => {
    expect(seasonOf(new Date(2026, 11, 26))).toBe('newYear');
    expect(seasonOf(new Date(2026, 11, 31))).toBe('newYear');
    expect(seasonOf(new Date(2027, 0, 6))).toBe('newYear');
  });

  it('sin imagen de Año Nuevo de ese año, sigue el navideño hasta el 6 de enero', () => {
    expect(seasonOf(new Date(2027, 11, 28))).toBe('christmas');
    expect(seasonOf(new Date(2028, 0, 3))).toBe('christmas');
  });

  it('el resto del año, el de siempre', () => {
    expect(seasonOf(new Date(2026, 10, 19))).toBe('regular');
    expect(seasonOf(new Date(2027, 0, 7))).toBe('regular');
    expect(seasonOf(new Date(2027, 5, 15))).toBe('regular');
  });
});
