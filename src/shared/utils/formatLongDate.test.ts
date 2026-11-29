import { describe, expect, it } from 'vitest';
import { formatLongDate } from './formatLongDate';

// Mediodía local: el día no cambia con la zona horaria de quien corre la prueba.
const date = new Date(2026, 10, 29, 12);

describe('fecha larga del encabezado', () => {
  it('en español va con mayúscula inicial y sin coma', () => {
    expect(formatLongDate(date, 'es')).toBe('Domingo 29 de noviembre de 2026');
  });

  it('en inglés usa el formato de Estados Unidos', () => {
    expect(formatLongDate(date, 'en')).toBe('Sunday, November 29, 2026');
  });
});
