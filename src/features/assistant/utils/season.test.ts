import { describe, expect, it } from 'vitest';
import { seasonOf } from './season';

describe('temporada del personaje', () => {
  it('navideño del 20 de noviembre al 6 de enero', () => {
    expect(seasonOf(new Date(2026, 10, 20))).toBe('christmas');
    expect(seasonOf(new Date(2026, 11, 25))).toBe('christmas');
    expect(seasonOf(new Date(2027, 0, 6))).toBe('christmas');
  });

  it('el resto del año, el de siempre', () => {
    expect(seasonOf(new Date(2026, 10, 19))).toBe('regular');
    expect(seasonOf(new Date(2027, 0, 7))).toBe('regular');
    expect(seasonOf(new Date(2027, 5, 15))).toBe('regular');
  });
});
