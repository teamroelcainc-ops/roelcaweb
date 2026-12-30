// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactSection } from '../../features/contact';
import { FaqSection } from '../../features/faq';
import { JobsSection } from '../../features/jobs';
import { SiteFooter } from '../../features/layout';
import { SECTION_IDS } from '../constants/site';
import { jsonResponse, renderWithProviders } from '../../test/renderWithProviders';
import SiteContentProvider from './SiteContentProvider';

const es = (text: string) => ({ es: text, en: '' });

/** Lo que el Admin publicó en RoelcApp → «Página Web» para la segunda mitad de la página. */
const PUBLISHED = {
  preguntas: {
    etiqueta: es('DUDAS'),
    titulo: es('Lo que más nos preguntan.'),
    preguntas: [
      { pregunta: es('¿Trabajan los sábados?'), respuesta: es('Sí, de 9:00 a 14:00 hrs.') },
      { pregunta: es('¿Cruzan HAZMAT?'), respuesta: es('Sí, con sus placas.') },
    ],
  },
  contacto: {
    etiqueta: es('CONTACTO'),
    titulo: es('¿Urgencia?'),
    mensaje: es(''),
    boton: es('WhatsApp'),
    mensajeWhatsApp: es('Hola Roelca'),
    oficina: es('Oficina'),
    direccion: es('Av. Reforma 100, Nuevo Laredo'),
    horario: es('Lunes a sábado'),
    oficinaTitulo: es('Roelca · Oficina nueva'),
    oficinaTexto: es('Nos cambiamos.'),
    puente3Titulo: es('Puente III'),
    puente3Texto: es('Carga.'),
    colombiaTitulo: es('Puente Colombia'),
    colombiaTexto: es('Carga.'),
    nota: es(''),
  },
  empleo: {
    etiqueta: es('EMPLEO'),
    titulo: es('Trabaja con nosotros.'),
    sinVacantes: es('No hay vacantes.'),
    vacantes: [
      {
        puesto: es('Operador de quinta rueda'),
        resumen: es('Cruces Nuevo Laredo ⇄ Laredo, TX.'),
        etiquetas: es('Licencia federal, Visa y FAST'),
      },
    ],
  },
  pie: { derechos: es('© Roelca 2027') },
};

const stubServer = (contenido: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) =>
      String(input) === '/api/contenido' ? jsonResponse({ version: 2, contenido }) : jsonResponse({}, 503),
    ),
  );

const renderSections = () =>
  renderWithProviders(
    <SiteContentProvider>
      <FaqSection />
      <ContactSection />
      <JobsSection />
      <SiteFooter />
    </SiteContentProvider>,
  );

beforeEach(() => {
  // jsdom no trae scrollIntoView; la Bolsa de trabajo lo usa al abrirse por su enlace.
  Element.prototype.scrollIntoView = vi.fn();
  window.location.hash = `#${SECTION_IDS.jobs}`;
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('secciones con lo publicado desde RoelcApp (2 de 2)', () => {
  it('sin nada publicado: las 8 preguntas de siempre, la oficina de siempre y sin vacantes', async () => {
    stubServer({});
    renderSections();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/contenido', expect.anything()));
    expect(screen.getAllByRole('group').filter((element) => element.tagName === 'DETAILS')).toHaveLength(8);
    expect(screen.getByText(/Mar de las Antillas #947/, { selector: 'span' })).toBeTruthy();
    expect(screen.getByText(/Por ahora no hay vacantes publicadas/)).toBeTruthy();
  });

  it('con lo publicado: preguntas, contacto, vacantes y pie nuevos', async () => {
    stubServer(PUBLISHED);
    const { container } = renderSections();

    expect(await screen.findByText('¿Trabajan los sábados?')).toBeTruthy();
    const questions = container.querySelectorAll('details.faq__item');
    expect(questions).toHaveLength(2);
    expect((questions[0] as HTMLDetailsElement).open).toBe(true);

    expect(screen.getByText('Av. Reforma 100, Nuevo Laredo', { exact: false })).toBeTruthy();
    const office = screen.getByRole('heading', { name: 'Roelca · Oficina nueva' }).closest('article');
    const officeMap = office && within(office).getByRole('link', { name: 'Ver en Google Maps' });
    expect(officeMap?.getAttribute('href')).toContain(encodeURIComponent('Av. Reforma 100, Nuevo Laredo'));
    expect(screen.queryByText(/Escríbenos y juntos/)).toBeNull();

    expect(screen.getByText('Operador de quinta rueda')).toBeTruthy();
    expect(screen.getByText('Visa y FAST')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    const position = screen.getByRole('combobox', { name: /Puesto/ }) as HTMLSelectElement;
    expect(position.value).toBe('Operador de quinta rueda');

    expect(screen.getByText('© Roelca 2027')).toBeTruthy();
  });
});
