import { describe, expect, it } from 'vitest';
import { EMPTY_SITE_CONTENT, parseSiteContent } from './siteContentSchema';

const card = (overrides: Record<string, unknown> = {}) => ({
  icono: 'flete',
  cotizar: 'freight',
  titulo: { es: 'Fletes', en: 'Freight' },
  texto: { es: 'De la planta a su destino.', en: 'From the plant to its destination.' },
  ...overrides,
});

const published = (servicio: unknown) => ({ version: 3, contenido: { servicio } });

const services = (tarjetas: unknown[]) => ({
  titulo: { es: 'Nuestros servicios', en: 'Our services' },
  subtitulo: { es: 'Lo que movemos.', en: '' },
  enlace: { es: 'Cotizar →', en: 'Get a quote →' },
  tarjetas,
});

describe('textos publicados de /api/contenido', () => {
  it('pasa «Servicio» al modelo del sitio; el inglés vacío muestra el español', () => {
    expect(parseSiteContent(published(services([card()])))).toEqual({
      services: {
        title: { es: 'Nuestros servicios', en: 'Our services' },
        lead: { es: 'Lo que movemos.', en: 'Lo que movemos.' },
        actionLabel: { es: 'Cotizar →', en: 'Get a quote →' },
        cards: [
          {
            icon: 'flete',
            quoteService: 'freight',
            title: { es: 'Fletes', en: 'Freight' },
            description: { es: 'De la planta a su destino.', en: 'From the plant to its destination.' },
          },
        ],
      },
    });
  });

  it('un ícono o servicio que el sitio no conoce usa el genérico, sin perder la tarjeta', () => {
    const [onlyCard] = parseSiteContent(published(services([card({ icono: 'avion', cotizar: 'aereo' })]))).services?.cards ?? [];
    expect([onlyCard?.icon, onlyCard?.quoteService]).toEqual(['caja', 'other']);
  });

  it('sin nada publicado, o con algo fuera de forma, la sección se queda con su texto de siempre', () => {
    expect(parseSiteContent({ version: 0, contenido: {} })).toEqual(EMPTY_SITE_CONTENT);
    expect(parseSiteContent({ version: 0, contenido: null })).toEqual(EMPTY_SITE_CONTENT);
    expect(parseSiteContent('<html>')).toEqual(EMPTY_SITE_CONTENT);
    expect(parseSiteContent(published(services([])))).toEqual(EMPTY_SITE_CONTENT);
    expect(parseSiteContent(published(services([card({ titulo: { es: '  ', en: 'x' } })])))).toEqual(EMPTY_SITE_CONTENT);
    expect(parseSiteContent(published(services(Array.from({ length: 7 }, () => card()))))).toEqual(EMPTY_SITE_CONTENT);
  });
});
