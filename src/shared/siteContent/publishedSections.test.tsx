// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AboutSection } from '../../features/about';
import { HomeHero } from '../../features/home';
import { QuoteSection } from '../../features/quote';
import { SafetySection } from '../../features/safety';
import { SolutionsSection } from '../../features/solutions';
import { jsonResponse, renderWithProviders } from '../../test/renderWithProviders';
import SiteContentProvider from './SiteContentProvider';

const es = (text: string) => ({ es: text, en: '' });

/** Lo que el Admin publicó en RoelcApp → «Página Web» para la primera mitad de la página. */
const PUBLISHED = {
  inicio: { titulo: es('Tu carga, del otro lado.'), lema: es(''), fundada: es('Desde 2009'), boton: es('Pide tu precio') },
  nosotros: {
    etiqueta: es(''),
    titulo: es('Somos de Nuevo Laredo.'),
    temas: [
      { nombre: es('Historia'), texto: es('Empezamos con un camión.') },
      { nombre: es('Valores'), texto: es('Puntualidad y respuesta inmediata.') },
    ],
  },
  seguridad: { titulo: es('Seguridad'), subtitulo: es(''), pasos: [{ titulo: es('Revisa'), texto: es('Inspección de 17 puntos.') }] },
  soluciones: {
    titulo: es('Soluciones'),
    subtitulo: es('A un clic.'),
    cotizaTitulo: es('Cotiza'),
    cotizaTexto: es('En un minuto.'),
    cotizaEnlace: es('Cotizar →'),
    embarqueTitulo: es('Mi embarque'),
    embarqueTexto: es('POD y factura.'),
    embarqueEnlace: es('Consultar →'),
    embarqueMensaje: es('Hola, mi referencia es:'),
    contactoTitulo: es('Contacto'),
    contactoTexto: es('Oficina.'),
    contactoEnlace: es('Ver →'),
    asistenteTitulo: es('Asistente'),
    asistenteTexto: es('Pregúntame.'),
    asistenteEnlace: es('Abrir →'),
  },
  cotiza: { etiqueta: es('COTIZA'), titulo: es('Tu precio en un minuto.'), nota: es('') },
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
      <HomeHero />
      <AboutSection />
      <SafetySection />
      <SolutionsSection />
      <QuoteSection />
    </SiteContentProvider>,
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('secciones con lo publicado desde RoelcApp (1 de 2)', () => {
  it('sin nada publicado, cada sección muestra su texto de siempre', async () => {
    stubServer({});
    renderSections();
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/contenido', expect.anything()));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Cruzamos tu carga a tiempo, sin tantas vueltas.');
    expect(screen.getByRole('button', { name: 'Nuestra historia' })).toBeTruthy();
    expect(screen.getByText('Paso 5')).toBeTruthy();
  });

  it('con lo publicado: textos, temas, pasos y tarjetas nuevos; lo vacío no se muestra', async () => {
    stubServer(PUBLISHED);
    renderSections();

    expect(await screen.findByText('Tu carga, del otro lado.')).toBeTruthy();
    expect(screen.queryByText('Servicio · Seguridad · Soluciones')).toBeNull();
    expect(screen.getByText('Pide tu precio')).toBeTruthy();

    expect(screen.getByText('Empezamos con un camión.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Valores' }));
    expect(screen.getByText('Puntualidad y respuesta inmediata.')).toBeTruthy();

    expect(screen.getByText('Inspección de 17 puntos.')).toBeTruthy();
    expect(screen.queryByText('Paso 2')).toBeNull();

    const shipment = screen.getByRole('link', { name: /Mi embarque/ });
    expect(decodeURIComponent(shipment.getAttribute('href') ?? '')).toContain('Hola, mi referencia es: ');

    const quote = screen.getByRole('heading', { name: 'Tu precio en un minuto.' }).closest('section');
    expect(quote && within(quote).queryByText(/Puedes agregar varios servicios/)).toBeNull();
  });
});
