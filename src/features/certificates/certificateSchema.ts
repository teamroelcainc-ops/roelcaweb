import { z } from 'zod';

// Solicitud de constancia: alguien de fuera pide confirmar que una persona trabajó en Roelca (laboral) o
// que una empresa fue cliente o proveedor (comercial). El sitio NUNCA confirma nada: solo avisa a Recursos
// Humanos o a Administración, que revisan y responden. El servidor (/api/constancia) vuelve a validar.

export const CERTIFICATE_TYPES = ['employment', 'commercial'] as const;
export type CertificateType = (typeof CERTIFICATE_TYPES)[number];

/** Relación comercial que declara el solicitante. Los valores son los que lee Administración en el correo. */
export const COMMERCIAL_RELATIONSHIPS = ['Cliente', 'Proveedor'] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PHONE_DIGITS = 10;

const isEmailOrPhone = (value: string): boolean => EMAIL_PATTERN.test(value) || value.replace(/\D/g, '').length >= MIN_PHONE_DIGITS;

/** Los mensajes son claves: el formulario las traduce al idioma activo. El servidor corta cada dato a 500 caracteres. */
export const certificateSchema = z
  .object({
    type: z.enum(CERTIFICATE_TYPES),
    /** Quién pide la constancia: su nombre y su empresa. */
    requester: z.string().trim().min(1, 'requesterRequired').max(500, 'tooLong'),
    /** De quién es: nombre completo de la persona, o razón social o RFC de la empresa. */
    subject: z.string().trim().min(1, 'subjectRequired').max(500, 'tooLong'),
    /** Laboral: puesto y periodo que le dijeron. Comercial: «Cliente» o «Proveedor». */
    declared: z.string().trim().min(1, 'declaredRequired').max(500, 'tooLong'),
    /** A dónde se manda la respuesta: correo o WhatsApp. */
    contact: z.string().trim().min(1, 'contactRequired').max(500, 'tooLong'),
    /** Aceptó el aviso de privacidad y los términos de uso (obligatorio). */
    acceptsLegal: z.boolean().refine((accepted) => accepted, 'legalRequired'),
  })
  .superRefine((certificate, context) => {
    if (certificate.contact !== '' && !isEmailOrPhone(certificate.contact)) {
      context.addIssue({ code: 'custom', path: ['contact'], message: 'contactInvalid' });
    }
  });

export type CertificateRequestForm = z.infer<typeof certificateSchema>;

export const EMPTY_CERTIFICATE_REQUEST: CertificateRequestForm = {
  type: 'employment',
  requester: '',
  subject: '',
  declared: '',
  contact: '',
  acceptsLegal: false,
};
