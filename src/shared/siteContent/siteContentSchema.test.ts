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
    expect(parseSiteContent(published(services([card()]))).services).toEqual({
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

  it('preguntas frecuentes: cada pregunta con su respuesta, en su orden', () => {
    const faq = parseSiteContent({
      contenido: {
        preguntas: {
          etiqueta: { es: '', en: '' },
          titulo: { es: 'Dudas', en: 'Questions' },
          preguntas: [
            { pregunta: { es: '¿Trabajan sábados?', en: '' }, respuesta: { es: 'Sí, de 9 a 14 hrs.', en: 'Yes, 9 am to 2 pm.' } },
            { pregunta: { es: '¿Cruzan HAZMAT?', en: 'Do you haul HAZMAT?' }, respuesta: { es: 'Sí.', en: '' } },
          ],
        },
      },
    }).faq;
    expect(faq?.eyebrow).toEqual({ es: '', en: '' });
    expect(faq?.items).toEqual([
      { question: { es: '¿Trabajan sábados?', en: '¿Trabajan sábados?' }, answer: { es: 'Sí, de 9 a 14 hrs.', en: 'Yes, 9 am to 2 pm.' } },
      { question: { es: '¿Cruzan HAZMAT?', en: 'Do you haul HAZMAT?' }, answer: { es: 'Sí.', en: 'Sí.' } },
    ]);
  });

  it('vacantes: los requisitos separados por coma son etiquetas; puede no haber vacantes', () => {
    const vacancy = {
      puesto: { es: 'Operador de quinta rueda', en: 'Tractor-trailer driver' },
      resumen: { es: 'Cruces.', en: '' },
      etiquetas: { es: 'Licencia federal, Visa y FAST', en: 'Mexican federal license' },
    };
    const heading = {
      etiqueta: { es: 'BOLSA', en: '' },
      titulo: { es: 'Trabaja con nosotros.', en: '' },
      sinVacantes: { es: 'No hay.', en: '' },
    };
    const jobs = parseSiteContent({ contenido: { empleo: { ...heading, vacantes: [vacancy] } } }).jobs;
    expect(jobs?.vacancies[0]?.tags).toEqual([
      { es: 'Licencia federal', en: 'Mexican federal license' },
      { es: 'Visa y FAST', en: 'Visa y FAST' },
    ]);
    expect(parseSiteContent({ contenido: { empleo: { ...heading, vacantes: [] } } }).jobs?.vacancies).toEqual([]);
  });

  it('un apartado que llega mal no tumba a los demás', () => {
    const content = parseSiteContent({ contenido: { pie: { derechos: { es: '© Roelca', en: '' } }, inicio: { titulo: 'sin idiomas' } } });
    expect(content.footer).toEqual({ legal: { es: '© Roelca', en: '© Roelca' } });
    expect(content.home).toBeNull();
  });
});

// Lo que la app trae de inicio en «Página Web» (copia de CONTENIDO_POR_OMISION de RoelcApp, V01182):
// si alguien lo publica tal cual, la web debe poder leer los 11 apartados.
describe('contrato con RoelcApp', () => {
  it('los 11 apartados que publica la app se leen completos', async () => {
    const { default: fromApp } = await import('./publishedDefaults.fixture.json');
    const content = parseSiteContent({ version: 1, contenido: fromApp });
    expect(Object.entries(content).filter(([, section]) => section === null)).toEqual([]);
    expect(content.faq?.items).toHaveLength(8);
    expect(content.contact?.locations.office.title.es).toBe('Roelca · Oficina y patio');
    expect(content.solutions?.shipmentMessage.es).toBe('Hola Roelca, quiero consultar mi embarque. Referencia: ');
  });
});
