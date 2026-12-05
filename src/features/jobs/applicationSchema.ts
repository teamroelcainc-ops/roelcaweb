import { z } from 'zod';
import { DEFAULT_COUNTRY_CODE, countryCodeSchema, nationalDigits } from '../../shared/forms/phone';
import { GENERAL_POOL_POSITION } from './vacancies';

// Solicitud de empleo. El servidor (/api/empleo) vuelve a validar el archivo y los datos: esto es para
// avisar al candidato antes de enviar, no una medida de seguridad.

/** Mismos límites que el servidor (functions/api/empleo.js). */
export const MAX_RESUME_BYTES = 8 * 1024 * 1024;
export const RESUME_ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
const RESUME_NAME_PATTERN = /\.(pdf|docx?|jpe?g|png)$/i;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Los mensajes son claves: el formulario las traduce al idioma activo. */
export const jobApplicationSchema = z
  .object({
    position: z.string().trim().min(1, 'positionRequired'),
    fullName: z.string().trim().min(1, 'nameRequired').max(120, 'tooLong'),
    countryCode: countryCodeSchema,
    phone: z.string().trim().min(1, 'phoneRequired').max(40, 'tooLong'),
    /** Opcional; si se escribe, debe ser un correo. */
    email: z
      .string()
      .trim()
      .max(160, 'tooLong')
      .refine((value) => value === '' || EMAIL_PATTERN.test(value), 'emailInvalid'),
    city: z.string().trim().max(120, 'tooLong'),
    about: z.string().trim().max(2000, 'tooLong'),
    driverDocuments: z.array(z.string()),
    resume: z
      .instanceof(File)
      .nullable()
      .refine((file) => file === null || RESUME_NAME_PATTERN.test(file.name), 'resumeType')
      .refine((file) => file === null || file.size <= MAX_RESUME_BYTES, 'resumeTooLarge'),
    acceptsPrivacy: z.boolean().refine((accepted) => accepted, 'privacyRequired'),
  })
  // Vacío ya lo avisa «phoneRequired»: no se repite con un segundo mensaje.
  .refine((application) => application.phone === '' || nationalDigits(application.phone, application.countryCode) !== null, {
    message: 'phoneInvalid',
    path: ['phone'],
  });

export type JobApplication = z.infer<typeof jobApplicationSchema>;

export const EMPTY_JOB_APPLICATION: JobApplication = {
  position: GENERAL_POOL_POSITION,
  fullName: '',
  countryCode: DEFAULT_COUNTRY_CODE,
  phone: '',
  email: '',
  city: '',
  about: '',
  driverDocuments: [],
  resume: null,
  acceptsPrivacy: false,
};
