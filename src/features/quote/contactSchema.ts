import { z } from 'zod';
import type { BilingualText } from '../../shared/i18n/language';

// Datos de contacto de quien pide la cotización. El servidor (/api/cotizacion) vuelve a validar: esto es
// para avisar al visitante antes de enviar, no una medida de seguridad.

/** Mismo criterio de correo que el servidor (functions/api/_lib.js → isEmail). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Pedido de Roelca: el WhatsApp lleva la lada del país: +52 México, +1 Estados Unidos y Canadá.
export const COUNTRY_CODES = ['+52', '+1'] as const;
export type CountryCode = (typeof COUNTRY_CODES)[number];

export const COUNTRY_CODE_LABELS: Record<CountryCode, BilingualText> = {
  '+52': { es: '+52 México', en: '+52 Mexico' },
  '+1': { es: '+1 USA/Canadá', en: '+1 USA/Canada' },
};

/**
 * El WhatsApp con su lada («+52 867 196 4690»), o null si no son 10 dígitos. Si el visitante repite la lada
 * («+52 867…», «1 956…») no se duplica; acepta el formato viejo «+52 1 867…».
 */
export const whatsappWithCode = (number: string, countryCode: CountryCode): string | null => {
  let digits = number.replace(/\D/g, '');
  const codeDigits = countryCode.slice(1);
  if (countryCode === '+52' && digits.length === 13 && digits.startsWith('521')) digits = digits.slice(3);
  if (digits.length === 10 + codeDigits.length && digits.startsWith(codeDigits)) digits = digits.slice(codeDigits.length);
  return digits.length === 10 ? `${countryCode} ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : null;
};

/** Los mensajes son claves: el formulario las traduce al idioma activo. */
export const quoteContactSchema = z
  .object({
    name: z.string().trim().min(1, 'nameRequired').max(120, 'tooLong'),
    company: z.string().trim().max(160, 'tooLong'),
    email: z.string().trim().min(1, 'emailRequired').regex(EMAIL_PATTERN, 'emailInvalid').max(160, 'tooLong'),
    countryCode: z.enum(COUNTRY_CODES),
    whatsapp: z.string().trim().min(1, 'whatsappRequired').max(40, 'tooLong'),
  })
  // Vacío ya lo avisa «whatsappRequired»: no se repite con un segundo mensaje.
  .superRefine((contact, context) => {
    if (contact.whatsapp !== '' && !whatsappWithCode(contact.whatsapp, contact.countryCode)) {
      context.addIssue({ code: 'custom', path: ['whatsapp'], message: 'whatsappInvalid' });
    }
  });

export type QuoteContact = z.infer<typeof quoteContactSchema>;

export const EMPTY_QUOTE_CONTACT: QuoteContact = { name: '', company: '', email: '', countryCode: '+52', whatsapp: '' };
