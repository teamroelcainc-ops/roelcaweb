import type { Language } from '../../../shared/i18n/language';
import { whatsappWithCode } from '../contactSchema';
import type { QuoteContact } from '../contactSchema';
import type { QuotedService } from '../types';

/** Cuerpo que espera POST /api/cotizacion (functions/api/cotizacion.js). Los nombres van en español: son su contrato. */
export type QuoteRequest = {
  lang: Language;
  servicios: { leyenda_es: string; leyenda_en: string; detalle: string }[];
  contacto: { nombre: string; empresa: string; correo: string; whatsapp: string };
};

export const buildQuoteRequest = (language: Language, services: readonly QuotedService[], contact: QuoteContact): QuoteRequest => ({
  lang: language,
  servicios: services.map((service) => ({
    leyenda_es: service.legend.es,
    leyenda_en: service.legend.en,
    // Roelca lee el detalle en español, sin importar el idioma del visitante.
    detalle: service.detail.es,
  })),
  contacto: {
    nombre: contact.name,
    empresa: contact.company,
    correo: contact.email,
    // Con la lada del país («+52 867 196 4690»), para que Roelca le escriba sin adivinar de dónde es.
    whatsapp: whatsappWithCode(contact.whatsapp, contact.countryCode) ?? contact.whatsapp,
  },
});

const DETAIL_INDENT = '\n   ';

const serviceLines = (services: readonly QuotedService[], language: Language): string =>
  services
    .map((service, index) => {
      const detail = service.detail[language];
      const indentedDetail = detail ? `${DETAIL_INDENT}${detail.replaceAll('\n', DETAIL_INDENT)}` : '';
      return `${index + 1}. ${service.legend[language]}${indentedDetail}`;
    })
    .join('\n');

/**
 * Mensaje de WhatsApp con la cotización completa. `folio` vacío = el correo no salió y el mensaje va sin él.
 */
export const buildQuoteWhatsAppMessage = (
  language: Language,
  services: readonly QuotedService[],
  contact: QuoteContact,
  folio: string,
): string => {
  const lines = serviceLines(services, language);
  const quoteReference = folio ? ` ${folio}` : '';

  if (language === 'en') {
    const company = contact.company ? ` from ${contact.company}` : '';
    return `Hi Roelca, this is ${contact.name}${company}. I'd like quote${quoteReference}:\n${lines}\nEmail: ${contact.email}`;
  }

  const company = contact.company ? ` de ${contact.company}` : '';
  return `Hola Roelca, soy ${contact.name}${company}. Solicito la cotización${quoteReference}:\n${lines}\nCorreo: ${contact.email}`;
};
