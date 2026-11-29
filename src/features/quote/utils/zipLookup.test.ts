import { describe, expect, it } from 'vitest';
import { citiesOfState, lookupZip, statesOfCountry } from './zipLookup';

describe('código postal → estado y ciudad', () => {
  it('México: estado por los dos primeros dígitos y ciudad si es de las frecuentes', () => {
    expect(lookupZip('mexico', '88000')).toEqual({ state: 'Tamaulipas', city: 'Nuevo Laredo' });
    expect(lookupZip('mexico', '64000')).toEqual({ state: 'Nuevo León', city: 'Monterrey' });
    expect(lookupZip('mexico', '66600')).toEqual({ state: 'Nuevo León', city: null });
  });

  it('Estados Unidos: estado por los tres primeros dígitos', () => {
    expect(lookupZip('unitedStates', '78041')).toEqual({ state: 'Texas', city: 'Laredo' });
    expect(lookupZip('unitedStates', '60601')).toEqual({ state: 'Illinois', city: null });
  });

  it('incompleto o desconocido no devuelve nada', () => {
    expect(lookupZip('mexico', '8800')).toBeNull();
    expect(lookupZip('mexico', '')).toBeNull();
    expect(lookupZip('mexico', '17000')).toBeNull();
  });

  it('ignora espacios y guiones', () => {
    expect(lookupZip('unitedStates', ' 78041-1234')).toEqual({ state: 'Texas', city: 'Laredo' });
  });
});

describe('catálogo de estados y ciudades', () => {
  it('lista los estados de cada país', () => {
    expect(statesOfCountry('mexico')).toHaveLength(32);
    expect(statesOfCountry('unitedStates')).toHaveLength(50);
  });

  it('sugiere ciudades; un estado sin sugerencias devuelve lista vacía', () => {
    expect(citiesOfState('mexico', 'Tamaulipas')).toContain('Nuevo Laredo');
    expect(citiesOfState('unitedStates', 'Texas')).toContain('Laredo');
    expect(citiesOfState('unitedStates', 'Alaska')).toEqual([]);
  });
});
