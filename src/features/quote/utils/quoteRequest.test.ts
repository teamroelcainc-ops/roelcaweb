import { describe, expect, it } from 'vitest';
import type { QuoteContact } from '../contactSchema';
import type { QuotedService } from '../types';
import { buildQuoteRequest, buildQuoteWhatsAppMessage } from './quoteRequest';

const services: QuotedService[] = [
  {
    id: 'a',
    legend: {
      es: 'Cruce de Importación - Caja - Cargada - 240 Laredo - Laredo - Nuevo Laredo',
      en: 'Crossing (Import) - Dry van - Loaded - 240 Laredo - Laredo - Nuevo Laredo',
    },
    detail: { es: '', en: '' },
  },
  {
    id: 'b',
    legend: {
      es: 'Flete de Exportación - Caja - Cargada - 240 Laredo - Monterrey a Laredo',
      en: 'Freight (Export) - Dry van - Loaded - 240 Laredo - Monterrey to Laredo',
    },
    detail: { es: 'Origen: Monterrey\nDestino: Laredo', en: 'Origin: Monterrey\nDestination: Laredo' },
  },
];

const contact: QuoteContact = { name: 'Ana Pérez', company: 'Acme', email: 'ana@acme.com', countryCode: '+52', whatsapp: '8671964690' };

describe('solicitud a /api/cotizacion', () => {
  it('lleva los dos idiomas del renglón, el detalle en español y el contacto', () => {
    expect(buildQuoteRequest('en', services, contact)).toEqual({
      lang: 'en',
      servicios: [
        { leyenda_es: services[0]?.legend.es, leyenda_en: services[0]?.legend.en, detalle: '' },
        { leyenda_es: services[1]?.legend.es, leyenda_en: services[1]?.legend.en, detalle: 'Origen: Monterrey\nDestino: Laredo' },
      ],
      contacto: { nombre: 'Ana Pérez', empresa: 'Acme', correo: 'ana@acme.com', whatsapp: '+52 867 196 4690' },
    });
  });

  it('el WhatsApp va con la lada que eligió (pedido de Roelca)', () => {
    expect(buildQuoteRequest('en', services, { ...contact, countryCode: '+1', whatsapp: '956-123-4567' }).contacto.whatsapp).toBe(
      '+1 956 123 4567',
    );
  });
});

describe('mensaje de WhatsApp de la cotización', () => {
  it('en español, con folio, empresa y el detalle con sangría', () => {
    expect(buildQuoteWhatsAppMessage('es', services, contact, 'COT-261129-1234')).toBe(
      'Hola Roelca, soy Ana Pérez de Acme. Solicito la cotización COT-261129-1234:\n' +
        '1. Cruce de Importación - Caja - Cargada - 240 Laredo - Laredo - Nuevo Laredo\n' +
        '2. Flete de Exportación - Caja - Cargada - 240 Laredo - Monterrey a Laredo\n' +
        '   Origen: Monterrey\n' +
        '   Destino: Laredo\n' +
        'Correo: ana@acme.com',
    );
  });

  it('en inglés y sin empresa', () => {
    const message = buildQuoteWhatsAppMessage('en', services, { ...contact, company: '' }, 'COT-1');
    expect(message.startsWith("Hi Roelca, this is Ana Pérez. I'd like quote COT-1:\n1. Crossing (Import)")).toBe(true);
    expect(message.endsWith('Email: ana@acme.com')).toBe(true);
  });

  it('sin folio (el correo no salió) el mensaje no deja un hueco', () => {
    expect(buildQuoteWhatsAppMessage('es', services, contact, '')).toContain('Solicito la cotización:\n1. ');
  });
});
