import { z } from 'zod';
import { DEFAULT_COUNTRY_CODE, countryCodeSchema, nationalDigits } from '../../shared/forms/phone';

// Datos de contacto de quien pide la cotización. El servidor (/api/cotizacion) vuelve a validar: esto es
// para avisar al visitante antes de enviar, no una medida de seguridad.

/** Mismo criterio de correo que el servidor (functions/api/_lib.js → isEmail). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Los mensajes son claves: el formulario las traduce al idioma activo. */
export const quoteContactSchema = z
  .object({
    name: z.string().trim().min(1, 'nameRequired').max(120, 'tooLong'),
    company: z.string().trim().max(160, 'tooLong'),
    /** Opcional: el contacto principal es el WhatsApp. Si lo escribe, también le llega la cotización por correo. */
    email: z
      .string()
      .trim()
      .max(160, 'tooLong')
      .refine((value) => value === '' || EMAIL_PATTERN.test(value), 'emailInvalid'),
    countryCode: countryCodeSchema,
    whatsapp: z.string().trim().min(1, 'whatsappRequired').max(40, 'tooLong'),
  })
  // Vacío ya lo avisa «whatsappRequired»: no se repite con un segundo mensaje.
  .refine((contact) => contact.whatsapp === '' || nationalDigits(contact.whatsapp, contact.countryCode) !== null, {
    message: 'whatsappInvalid',
    path: ['whatsapp'],
  });

export type QuoteContact = z.infer<typeof quoteContactSchema>;

export const EMPTY_QUOTE_CONTACT: QuoteContact = { name: '', company: '', email: '', countryCode: DEFAULT_COUNTRY_CODE, whatsapp: '' };
