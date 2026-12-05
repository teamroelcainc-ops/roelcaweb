import type { Language } from '../../../shared/i18n/language';
import type { JobApplication } from '../applicationSchema';
import { isDriverPosition } from '../vacancies';
import { phoneE164 } from '../../../shared/forms/phone';

/**
 * Cuerpo que espera POST /api/empleo (functions/api/empleo.js). Los nombres de los campos van en
 * español: son su contrato. Los documentos de operador solo se mandan si el puesto es de operador.
 */
export const buildApplicationFormData = (application: JobApplication, language: Language): FormData => {
  const formData = new FormData();
  const driverDocuments = isDriverPosition(application.position) ? application.driverDocuments : [];

  formData.append('puesto', application.position);
  formData.append('nombre', application.fullName);
  formData.append('telefono', phoneE164(application.phone, application.countryCode));
  formData.append('correo', application.email);
  formData.append('ciudad', application.city);
  formData.append('mensaje', application.about);
  formData.append('documentos', driverDocuments.join(', '));
  formData.append('lang', language);

  if (application.resume) formData.append('cv', application.resume);

  return formData;
};
