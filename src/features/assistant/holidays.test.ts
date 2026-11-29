import { describe, expect, it } from 'vitest';
import { HOLIDAYS, nextHolidayFact } from './holidays';

describe('aviso de días festivos bancarios', () => {
  it('avisa cuando falta un mes o menos, con la fecha escrita y dónde cierran', () => {
    const fact = nextHolidayFact(new Date(2026, 10, 29, 9));
    expect(fact?.text.es).toBe(
      'el viernes 25 de diciembre (Navidad) no abren los bancos ni en México ni en Estados Unidos. Si tienes pagos o pedimentos pendientes, adelántalos.',
    );
    expect(fact?.text.en).toBe(
      'banks are closed in Mexico or the United States on Friday, December 25 (Christmas). If you have payments or pedimentos due, get them done early.',
    );
    expect(fact?.category.es).toBe('Aviso');
  });

  it('el mismo día festivo todavía avisa', () => {
    expect(nextHolidayFact(new Date(2027, 0, 1, 23))?.text.es).toContain('(Año Nuevo)');
  });

  it('un festivo solo de Estados Unidos lo dice', () => {
    expect(nextHolidayFact(new Date(2027, 0, 10))?.text.es).toContain(
      '(Martin Luther King Jr. Day) no abren los bancos en Estados Unidos.',
    );
  });

  it('si falta más de un mes, no avisa', () => {
    expect(nextHolidayFact(new Date(2027, 3, 1))).toBeNull();
  });

  it('después de la última fecha de la lista deja de avisar', () => {
    expect(nextHolidayFact(new Date(2028, 0, 2))).toBeNull();
  });

  it('la lista está en orden de fecha (el primero que aplica es el más cercano)', () => {
    const dates = HOLIDAYS.map((holiday) => holiday.date);
    expect(dates).toEqual([...dates].sort());
  });
});
