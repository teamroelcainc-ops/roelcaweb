// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SiteContentProvider from '../../../shared/siteContent/SiteContentProvider';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import ServicesSection from './ServicesSection';

const sectionCards = () =>
  within(screen.getByRole('list'))
    .getAllByRole('heading')
    .map((heading) => heading.textContent);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ServicesSection', () => {
  it('sin nada publicado muestra el texto de siempre', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ version: 0, contenido: {} })),
    );
    renderWithProviders(
      <SiteContentProvider>
        <ServicesSection />
      </SiteContentProvider>,
    );
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('Servicio');
    await vi.waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/contenido', expect.anything()));
    expect(sectionCards()).toEqual(['Cruces', 'Fletes', 'Otros servicios']);
  });

  it('con «Servicio» publicado desde RoelcApp, pinta esos textos y tarjetas', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url === '/api/contenido'
          ? jsonResponse({
              version: 4,
              contenido: {
                servicio: {
                  titulo: { es: 'Lo que hacemos', en: 'What we do' },
                  subtitulo: { es: 'Cruces y fletes.', en: '' },
                  enlace: { es: 'Pedir precio →', en: 'Get a price →' },
                  tarjetas: [
                    { icono: 'flete', cotizar: 'freight', titulo: { es: 'Fletes', en: 'Freight' }, texto: { es: 'Directo.', en: '' } },
                    { icono: 'cruce', cotizar: 'crossing', titulo: { es: 'Cruces', en: 'Crossings' }, texto: { es: 'A tiempo.', en: '' } },
                  ],
                },
              },
            })
          : jsonResponse({}, 503),
      ),
    );
    renderWithProviders(
      <SiteContentProvider>
        <ServicesSection />
      </SiteContentProvider>,
    );
    expect(await screen.findByText('Cruces y fletes.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('Lo que hacemos');
    expect(sectionCards()).toEqual(['Fletes', 'Cruces']);
    expect(screen.getAllByText('Pedir precio →')).toHaveLength(2);
  });
});
