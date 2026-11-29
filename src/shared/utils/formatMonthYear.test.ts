import { describe, expect, it } from 'vitest';
import { formatMonthYear } from './formatMonthYear';

describe('mes y año de una fecha', () => {
  it('en español y en inglés', () => {
    expect(formatMonthYear('2026-11-20', 'es')).toBe('noviembre de 2026');
    expect(formatMonthYear('2026-11-20', 'en')).toBe('November 2026');
  });

  it('el día 1 no se recorre al mes anterior', () => {
    expect(formatMonthYear('2026-03-01', 'es')).toBe('marzo de 2026');
  });

  it('una fecha que no se entiende devuelve vacío', () => {
    expect(formatMonthYear('pronto', 'es')).toBe('');
  });
});
