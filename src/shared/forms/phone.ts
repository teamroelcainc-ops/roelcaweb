import { z } from 'zod';

// Teléfonos / WhatsApp de los formularios: lada del país + 10 dígitos. Los clientes, proveedores y
// candidatos de Roelca son de México o de Estados Unidos.

export const COUNTRY_CODES = [
  { code: '+52', label: { es: 'México', en: 'Mexico' } },
  { code: '+1', label: { es: 'EUA', en: 'USA' } },
] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number]['code'];

export const countryCodeSchema = z.enum(['+52', '+1']);

export const DEFAULT_COUNTRY_CODE: CountryCode = '+52';

/**
 * Los 10 dígitos del número, sin la lada aunque se repita ("+52 867…", "52 1 867…", "1 956…").
 * `null` si no quedan exactamente 10.
 */
export const nationalDigits = (value: string, countryCode: CountryCode): string | null => {
  let digits = value.replace(/\D/g, '');
  const code = countryCode.slice(1);
  if (digits.length === 10 + code.length && digits.startsWith(code)) digits = digits.slice(code.length);
  if (countryCode === '+52' && digits.length === 13 && digits.startsWith('521')) digits = digits.slice(3);
  return /^\d{10}$/.test(digits) ? digits : null;
};

/** Número internacional (E.164), p. ej. "+528671964690": así se abre directo en WhatsApp. */
export const phoneE164 = (value: string, countryCode: CountryCode): string =>
  `${countryCode}${nationalDigits(value, countryCode) ?? value.replace(/\D/g, '')}`;
