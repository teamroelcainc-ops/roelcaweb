import type { Country } from '../types';
import {
  MEXICO_CITIES_BY_STATE,
  MEXICO_CITY_ZIP_RANGES,
  MEXICO_STATE_ZIP_RANGES,
  US_CITIES_BY_STATE,
  US_CITY_ZIP_RANGES,
  US_STATES,
  US_STATE_ZIP_RANGES,
} from './locationData';
import type { ZipRange } from './locationData';

const findInRanges = (ranges: readonly ZipRange[], value: number): string | null =>
  ranges.find(([first, last]) => value >= first && value <= last)?.[2] ?? null;

export const statesOfCountry = (country: Country): readonly string[] =>
  country === 'unitedStates' ? US_STATES : Object.keys(MEXICO_CITIES_BY_STATE);

/** Ciudades sugeridas de un estado (el visitante puede escribir otra). */
export const citiesOfState = (country: Country, state: string): readonly string[] =>
  (country === 'unitedStates' ? US_CITIES_BY_STATE : MEXICO_CITIES_BY_STATE)[state] ?? [];

export type ZipMatch = {
  state: string;
  /** null = el código es de ese estado, pero no de una de las ciudades frecuentes. */
  city: string | null;
};

/**
 * Estado (y ciudad, si es de las frecuentes) de un código postal de 5 dígitos.
 * null = incompleto o fuera de los rangos conocidos.
 */
export const lookupZip = (country: Country, zip: string): ZipMatch | null => {
  const digits = zip.replace(/\D/g, '');
  if (digits.length < 5) return null;

  // Solo los primeros 5: un ZIP de Estados Unidos puede venir con extensión (78041-1234).
  const code = Number(digits.slice(0, 5));
  const isUnitedStates = country === 'unitedStates';
  const state = isUnitedStates
    ? findInRanges(US_STATE_ZIP_RANGES, Math.floor(code / 100))
    : findInRanges(MEXICO_STATE_ZIP_RANGES, Math.floor(code / 1000));

  if (!state) return null;

  return { state, city: findInRanges(isUnitedStates ? US_CITY_ZIP_RANGES : MEXICO_CITY_ZIP_RANGES, code) };
};
