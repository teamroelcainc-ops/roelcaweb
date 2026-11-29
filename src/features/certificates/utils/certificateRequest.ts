import type { Language } from '../../../shared/i18n/language';
import type { CertificateRequestForm, CertificateType } from '../certificateSchema';

/** Como llama el servidor a cada tipo (functions/api/constancia.js). */
const SERVER_TYPE: Record<CertificateType, 'laboral' | 'comercial'> = {
  employment: 'laboral',
  commercial: 'comercial',
};

/** Cuerpo que espera POST /api/constancia. Los nombres van en español: son su contrato. */
export type CertificateRequest = {
  tipo: 'laboral' | 'comercial';
  solicitante: string;
  sobre: string;
  dato: string;
  contacto: string;
  lang: Language;
};

export const buildCertificateRequest = (certificate: CertificateRequestForm, language: Language): CertificateRequest => ({
  tipo: SERVER_TYPE[certificate.type],
  solicitante: certificate.requester,
  sobre: certificate.subject,
  dato: certificate.declared,
  contacto: certificate.contact,
  lang: language,
});
