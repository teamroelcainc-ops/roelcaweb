// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { API_ROUTES } from '../../../shared/constants/site';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import QuoteSection from './QuoteSection';

/** El servidor de mentira: contesta la cotización con lo que diga la prueba; lo demás, sin servicio. */
const stubServer = (quoteResponse: () => Response) => {
  const fetchMock = vi.fn((input: RequestInfo | URL) =>
    Promise.resolve(String(input).includes(API_ROUTES.quote) ? quoteResponse() : jsonResponse({}, 503)),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const addImportCrossing = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Cruce' }));
  await user.click(screen.getByRole('button', { name: 'Importación' }));
  await user.click(screen.getByRole('button', { name: 'Caja' }));
  await user.click(screen.getByRole('button', { name: 'Cargado' }));
  await user.click(screen.getByRole('button', { name: '240 - Laredo' }));
  await user.click(screen.getByRole('button', { name: '+ Agregar a la cotización' }));
};

const fillContact = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('Nombre'), 'Ana Pérez');
  await user.type(screen.getByLabelText('Correo'), 'ana@ejemplo.com');
  await user.type(screen.getByLabelText('WhatsApp'), '8671234567');
};

describe('Cotizador', () => {
  it('«Limpiar formulario» borra el servicio a medias y la cotización, y empieza de cero', async () => {
    stubServer(() => jsonResponse({ folio: 'RC-1' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);
    await user.click(screen.getByRole('button', { name: 'Flete' }));

    await user.click(screen.getByRole('button', { name: 'Limpiar formulario' }));

    expect(screen.queryByText(/Tu cotización/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Flete' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText('Tipo de flete')).not.toBeInTheDocument();
    expect(screen.getByText('Formulario limpio. Empieza de nuevo.')).toBeInTheDocument();
  });

  it('no pide los datos de contacto hasta que hay un servicio en la cotización', async () => {
    stubServer(() => jsonResponse({ folio: 'RC-1' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);

    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();

    await addImportCrossing(user);

    expect(screen.getByText(/Tu cotización · 1 servicio/)).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toBeInTheDocument();
  });

  it('avisa qué dato falta y no envía nada', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'RC-1' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);

    await user.click(screen.getByRole('button', { name: 'Solicitar cotización' }));

    expect(await screen.findByText('Escribe tu nombre.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu correo.')).toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.quote))).toHaveLength(0);
  });

  it('envía la cotización y muestra el folio que devuelve el servidor', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'RC-2026-0042' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);
    await fillContact(user);

    await user.click(screen.getByRole('button', { name: 'Solicitar cotización' }));

    const result = await screen.findByRole('status');
    expect(within(result).getByText('Solicitud RC-2026-0042 enviada a ana@ejemplo.com')).toBeInTheDocument();
    // Pedido de Roelca: «te enviará la cotización» (no «el precio») y su WhatsApp si le urge.
    expect(result).toHaveTextContent(
      'Un ejecutivo de Roelca te enviará la cotización en breve. ¿Te urge? Mándanos un WhatsApp al +52 867 196 4690.',
    );
    expect(fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.quote))).toHaveLength(1);
    // La cotización enviada se vacía: los datos de contacto ya no están.
    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();
  });

  it('si el correo no sale, ofrece mandar la cotización por WhatsApp', async () => {
    stubServer(() => jsonResponse({}, 500));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);
    await fillContact(user);

    await user.click(screen.getByRole('button', { name: 'Solicitar cotización' }));

    const result = await screen.findByRole('status');
    expect(within(result).getByText('No pudimos enviar tu solicitud por correo')).toBeInTheDocument();
    const whatsAppLink = within(result).getByRole('link', { name: 'Enviar por WhatsApp' });
    expect(decodeURIComponent(whatsAppLink.getAttribute('href') ?? '')).toContain('Ana Pérez');
  });

  it('permite quitar un servicio de la cotización', async () => {
    stubServer(() => jsonResponse({ folio: 'RC-1' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);

    await user.click(screen.getByRole('button', { name: /^Quitar:/ }));

    expect(screen.queryByText(/Tu cotización ·/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();
  });
});
