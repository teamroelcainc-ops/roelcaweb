import { describe, expect, it } from 'vitest';
import { EMPTY_LIVE_DATA } from '../../../shared/liveData/liveDataSchema';
import type { LiveData } from '../../../shared/liveData/liveDataSchema';
import { FACTS } from '../facts';
import { buildLiveFacts, pickFact } from './pickFact';

/** Devuelve los números dados, en orden, y repite el último. */
const sequence = (...values: number[]) => {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)] ?? 0;
};

const farFromHolidays = new Date(2027, 3, 1);
const nearChristmas = new Date(2026, 11, 1);

const liveData: LiveData = {
  weather: { temperatureCelsius: 40, description: null, alert: { es: 'hoy se esperan 40 °C', en: '40 °C expected today' } },
  exchangeRate: 17.5,
  bridgeWaits: [
    { name: 'Puente III', minutes: 45 },
    { name: 'Puente Colombia', minutes: 10 },
  ],
};

describe('datos de ahora', () => {
  it('arma la espera en puentes en los dos idiomas y agrega la alerta de clima', () => {
    expect(buildLiveFacts(liveData).map((fact) => fact.text)).toEqual([
      {
        es: 'la espera actual para carga es de Puente III: 45 min, Puente Colombia: 10 min.',
        en: 'the current commercial wait is World Trade Bridge: 45 min, Colombia Bridge: 10 min.',
      },
      { es: 'hoy se esperan 40 °C', en: '40 °C expected today' },
    ]);
  });

  it('sin datos en vivo no hay datos de ahora', () => {
    expect(buildLiveFacts(EMPTY_LIVE_DATA)).toEqual([]);
  });
});

describe('qué dato muestra el asistente', () => {
  it('sin festivo cerca ni datos en vivo, sale uno de la lista', () => {
    const fact = pickFact({ liveData: EMPTY_LIVE_DATA, today: farFromHolidays, previous: null, random: sequence(0) });
    expect(fact).toBe(FACTS[0]);
  });

  it('con un festivo a menos de un mes, a veces sale el aviso', () => {
    expect(pickFact({ liveData: EMPTY_LIVE_DATA, today: nearChristmas, previous: null, random: sequence(0.1) }).category.es).toBe('Aviso');
    expect(pickFact({ liveData: EMPTY_LIVE_DATA, today: nearChristmas, previous: null, random: sequence(0.9, 0) }).category.es).not.toBe(
      'Aviso',
    );
  });

  it('con datos en vivo, a veces sale uno de ahora', () => {
    const fact = pickFact({ liveData, today: farFromHolidays, previous: null, random: sequence(0.1, 0) });
    expect(fact.category.es).toBe('Puentes');
  });

  it('no repite el dato que ya se está mostrando', () => {
    const previous = FACTS[0] ?? null;
    const fact = pickFact({ liveData: EMPTY_LIVE_DATA, today: farFromHolidays, previous, random: sequence(0, 0.5) });
    expect(fact).not.toBe(previous);
  });

  it('con un número al azar en el límite no se sale de la lista', () => {
    const fact = pickFact({ liveData: EMPTY_LIVE_DATA, today: farFromHolidays, previous: null, random: sequence(0.999999) });
    expect(fact).toBe(FACTS[FACTS.length - 1]);
  });
});
