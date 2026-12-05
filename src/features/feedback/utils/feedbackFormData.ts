import type { Language } from '../../../shared/i18n/language';
import type { Feedback, FeedbackType } from '../feedbackSchema';
import { phoneE164 } from '../../../shared/forms/phone';

/** Como llama el servidor a cada tipo (functions/api/buzon.js). */
const SERVER_TYPE: Record<FeedbackType, string> = {
  complaint: 'queja',
  suggestion: 'sugerencia',
  compliment: 'felicitacion',
};

/**
 * Cuerpo que espera POST /api/buzon. Los nombres de los campos van en español: son su contrato.
 * Solo una queja manda los datos de contacto, de la operación y la evidencia.
 */
export const buildFeedbackFormData = (feedback: Feedback, language: Language): FormData => {
  const formData = new FormData();

  formData.append('tipo', SERVER_TYPE[feedback.type]);
  formData.append('mensaje', feedback.message);
  formData.append('lang', language);

  if (feedback.type !== 'complaint') {
    formData.append('contacto', feedback.contact);
    return formData;
  }

  formData.append('nombre', feedback.name);
  formData.append('empresa', feedback.company);
  formData.append('telefono', phoneE164(feedback.phone, feedback.countryCode));
  formData.append('correo', feedback.email);
  formData.append('contacto', feedback.email);
  formData.append('referencia', feedback.reference);
  formData.append('fecha', feedback.serviceDate);
  formData.append('caja', feedback.trailerNumber);
  formData.append('servicio', feedback.serviceType);
  feedback.evidence.forEach((file) => formData.append('evidencia', file));

  return formData;
};
