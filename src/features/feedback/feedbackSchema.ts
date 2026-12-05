import { z } from 'zod';
import { DEFAULT_COUNTRY_CODE, countryCodeSchema, nationalDigits } from '../../shared/forms/phone';

// Buzón: queja, sugerencia o felicitación para Gerencia. El servidor (/api/buzon) vuelve a validar:
// esto es para avisar al visitante antes de enviar, no una medida de seguridad.

export const FEEDBACK_TYPES = ['complaint', 'suggestion', 'compliment'] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

/** Valores que el servidor imprime tal cual en el correo a Gerencia. */
export const COMPLAINT_SERVICE_TYPES = ['Cruce', 'Flete', 'Movimiento', 'Otro'] as const;

/** Mismos límites que el servidor (functions/api/buzon.js). */
export const MAX_EVIDENCE_FILES = 5;
export const MAX_EVIDENCE_BYTES = 6 * 1024 * 1024;
export const EVIDENCE_ACCEPT = 'image/*,.pdf';
const EVIDENCE_NAME_PATTERN = /\.(pdf|jpe?g|png|webp|heic)$/i;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PHONE_DIGITS = 10;

const isEmail = (value: string): boolean => EMAIL_PATTERN.test(value);
const isPhone = (value: string): boolean => value.replace(/\D/g, '').length >= MIN_PHONE_DIGITS;

/**
 * Un solo formulario para los tres tipos. Los datos de contacto y de la operación solo se exigen en una
 * queja (para darle seguimiento); una sugerencia o felicitación puede ser anónima.
 * Los mensajes son claves: el formulario las traduce al idioma activo.
 */
export const feedbackSchema = z
  .object({
    type: z.enum(FEEDBACK_TYPES),
    message: z.string().trim().min(1, 'messageRequired').max(3000, 'tooLong'),
    /** Sugerencia o felicitación: correo o WhatsApp, o vacío si es anónima. */
    contact: z.string().trim().max(160, 'tooLong'),
    name: z.string().trim().max(120, 'tooLong'),
    company: z.string().trim().max(160, 'tooLong'),
    countryCode: countryCodeSchema,
    phone: z.string().trim().max(40, 'tooLong'),
    email: z.string().trim().max(160, 'tooLong'),
    reference: z.string().trim().max(60, 'tooLong'),
    /** AAAA-MM-DD, como lo entrega el campo de fecha; vacío si no se sabe. */
    serviceDate: z.string().trim().max(10, 'tooLong'),
    trailerNumber: z.string().trim().max(60, 'tooLong'),
    serviceType: z.enum(['', ...COMPLAINT_SERVICE_TYPES]),
    evidence: z.array(z.instanceof(File)),
  })
  .superRefine((feedback, context) => {
    const addIssue = (field: string, message: string) => context.addIssue({ code: 'custom', path: [field], message });

    if (feedback.type !== 'complaint') {
      if (feedback.contact !== '' && !isEmail(feedback.contact) && !isPhone(feedback.contact)) {
        addIssue('contact', 'contactInvalid');
      }
      return;
    }

    if (feedback.name === '') addIssue('name', 'nameRequired');
    if (feedback.company === '') addIssue('company', 'companyRequired');

    if (feedback.phone === '') addIssue('phone', 'phoneRequired');
    else if (nationalDigits(feedback.phone, feedback.countryCode) === null) addIssue('phone', 'phoneInvalid');

    if (feedback.email === '') addIssue('email', 'emailRequired');
    else if (!isEmail(feedback.email)) addIssue('email', 'emailInvalid');

    if (feedback.evidence.length > MAX_EVIDENCE_FILES) addIssue('evidence', 'evidenceTooMany');
    else if (feedback.evidence.some((file) => !EVIDENCE_NAME_PATTERN.test(file.name))) addIssue('evidence', 'evidenceType');
    else if (feedback.evidence.some((file) => file.size > MAX_EVIDENCE_BYTES)) addIssue('evidence', 'evidenceTooLarge');
  });

export type Feedback = z.infer<typeof feedbackSchema>;

export const EMPTY_FEEDBACK: Feedback = {
  type: 'suggestion',
  message: '',
  contact: '',
  name: '',
  company: '',
  countryCode: DEFAULT_COUNTRY_CODE,
  phone: '',
  email: '',
  reference: '',
  serviceDate: '',
  trailerNumber: '',
  serviceType: '',
  evidence: [],
};
