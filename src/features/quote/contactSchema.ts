import { z } from 'zod';

// Datos de contacto de quien pide la cotización. El servidor (/api/cotizacion) vuelve a validar: esto es
// para avisar al visitante antes de enviar, no una medida de seguridad.

/** Mismo criterio de correo que el servidor (functions/api/_lib.js → isEmail). */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MIN_PHONE_DIGITS = 10;

const countDigits = (value: string): number => value.replace(/\D/g, '').length;

/** Los mensajes son claves: el formulario las traduce al idioma activo. */
export const quoteContactSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired').max(120, 'tooLong'),
  company: z.string().trim().max(160, 'tooLong'),
  email: z.string().trim().min(1, 'emailRequired').regex(EMAIL_PATTERN, 'emailInvalid').max(160, 'tooLong'),
  whatsapp: z
    .string()
    .trim()
    .min(1, 'whatsappRequired')
    .max(40, 'tooLong')
    // Vacío ya lo avisa «whatsappRequired»: no se repite con un segundo mensaje.
    .refine((value) => value === '' || countDigits(value) >= MIN_PHONE_DIGITS, 'whatsappInvalid'),
  // Aviso de privacidad y términos de uso (2027). No viaja al servidor: quoteRequest arma el envío campo por campo.
  acceptsLegal: z.boolean().refine((accepted) => accepted, 'legalRequired'),
});

export type QuoteContact = z.infer<typeof quoteContactSchema>;

export const EMPTY_QUOTE_CONTACT: QuoteContact = { name: '', company: '', email: '', whatsapp: '', acceptsLegal: false };
