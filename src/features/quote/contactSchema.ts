import { z } from 'zod';

// Datos de contacto de quien pide la cotización. El servidor (/api/cotizacion) vuelve a validar: esto es
// para avisar al visitante antes de enviar, no una medida de seguridad.

/** Mismo criterio de correo que el servidor (functions/api/_lib.js → isEmail). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Ladas del WhatsApp: México y Estados Unidos (de donde son los clientes de Roelca). */
export const COUNTRY_CODES = [
  { code: '+52', label: { es: 'México', en: 'Mexico' } },
  { code: '+1', label: { es: 'EUA', en: 'USA' } },
] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number]['code'];

/**
 * Los 10 dígitos del número, sin la lada aunque el visitante la repita ("+52 867…", "52 1 867…", "1 956…").
 * `null` si no quedan exactamente 10.
 */
export const nationalDigits = (value: string, countryCode: CountryCode): string | null => {
  let digits = value.replace(/\D/g, '');
  const code = countryCode.slice(1);
  if (digits.length === 10 + code.length && digits.startsWith(code)) digits = digits.slice(code.length);
  if (countryCode === '+52' && digits.length === 13 && digits.startsWith('521')) digits = digits.slice(3);
  return /^\d{10}$/.test(digits) ? digits : null;
};

/** Número internacional para WhatsApp (E.164), p. ej. "+528671964690". */
export const whatsappE164 = (value: string, countryCode: CountryCode): string =>
  `${countryCode}${nationalDigits(value, countryCode) ?? value.replace(/\D/g, '')}`;

/** Los mensajes son claves: el formulario las traduce al idioma activo. */
export const quoteContactSchema = z
  .object({
    name: z.string().trim().min(1, 'nameRequired').max(120, 'tooLong'),
    company: z.string().trim().max(160, 'tooLong'),
    email: z.string().trim().min(1, 'emailRequired').regex(EMAIL_PATTERN, 'emailInvalid').max(160, 'tooLong'),
    countryCode: z.enum(['+52', '+1']),
    whatsapp: z.string().trim().min(1, 'whatsappRequired').max(40, 'tooLong'),
  })
  // Vacío ya lo avisa «whatsappRequired»: no se repite con un segundo mensaje.
  .refine((contact) => contact.whatsapp === '' || nationalDigits(contact.whatsapp, contact.countryCode) !== null, {
    message: 'whatsappInvalid',
    path: ['whatsapp'],
  });

export type QuoteContact = z.infer<typeof quoteContactSchema>;

export const EMPTY_QUOTE_CONTACT: QuoteContact = { name: '', company: '', email: '', countryCode: '+52', whatsapp: '' };
