import type { BilingualText } from '../i18n/language';

// Textos legales cortos que usan varios formularios. El aviso completo vive en features/privacy y los
// términos de uso en features/terms; aquí solo lo que se repite junto a cada formulario.

/** Versión corta del aviso de privacidad para formularios (aviso 2027, versión «Usuarios web y RoelcApp»). */
export const PRIVACY_SHORT_NOTICE: BilingualText = {
  es: 'Roelca usa tus datos para responder tu solicitud, verificar tu teléfono y contactarte por WhatsApp, llamada o correo.',
  en: 'Roelca uses your data to respond to your request, verify your phone and contact you by WhatsApp, phone or email.',
};

/** Casilla que se marca antes de enviar un formulario. */
export const ACCEPT_LEGAL: BilingualText = {
  es: 'Leí y acepto el aviso de privacidad y los términos de uso.',
  en: 'I have read and accept the privacy notice and the terms of use.',
};

export const READ_PRIVACY: BilingualText = { es: 'Aviso de privacidad', en: 'Privacy notice' };
export const READ_TERMS: BilingualText = { es: 'Términos de uso', en: 'Terms of use' };

/** Mensaje cuando no se marcó la casilla. */
export const ACCEPT_LEGAL_REQUIRED: BilingualText = {
  es: 'Para enviar, acepta el aviso de privacidad y los términos de uso.',
  en: 'To submit, accept the privacy notice and the terms of use.',
};
