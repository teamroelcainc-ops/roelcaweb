import { describe, expect, it } from 'vitest';
import { EMPTY_LIVE_DATA, parseLiveData } from './liveDataSchema';

describe('datos en vivo de /api/datos', () => {
  it('pasa la respuesta completa al modelo del sitio', () => {
    const data = parseLiveData({
      clima: { temp: 23.4, desc: 'Despejado', alerta: { es: 'hoy se esperan 40 °C', en: '40 °C expected today' } },
      dof: { valor: 17.4958, fecha: '27/11/2026' },
      puentes: [{ nombre: 'Puente III', min: 45 }],
    });

    expect(data).toEqual({
      weather: {
        temperatureCelsius: 23.4,
        description: { es: 'Despejado', en: 'Clear' },
        alert: { es: 'hoy se esperan 40 °C', en: '40 °C expected today' },
      },
      exchangeRate: 17.4958,
      bridgeWaits: [{ name: 'Puente III', minutes: 45 }],
    });
  });

  it('cada parte puede faltar (el servidor la manda en null si su fuente falló)', () => {
    expect(parseLiveData({ clima: null, dof: null, puentes: [] })).toEqual(EMPTY_LIVE_DATA);
    expect(parseLiveData({ clima: { desc: 'Lluvia' }, dof: null, puentes: [] }).weather).toBeNull();
    expect(parseLiveData({ clima: { temp: 0, desc: '' }, dof: null }).weather).toEqual({
      temperatureCelsius: 0,
      description: null,
      alert: null,
    });
  });

  it('una descripción del clima que no conoce se muestra tal cual', () => {
    expect(parseLiveData({ clima: { temp: 10, desc: 'Granizo' } }).weather?.description).toEqual({ es: 'Granizo', en: 'Granizo' });
  });

  it('una respuesta con otra forma cuenta como sin datos, sin romper la página', () => {
    expect(parseLiveData(null)).toEqual(EMPTY_LIVE_DATA);
    expect(parseLiveData('error')).toEqual(EMPTY_LIVE_DATA);
    expect(parseLiveData({ dof: { valor: 'diecisiete' } })).toEqual(EMPTY_LIVE_DATA);
  });
});
