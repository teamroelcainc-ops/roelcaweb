// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { API_ROUTES } from '../../../shared/constants/site';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import QuoteSection from './QuoteSection';

// El SMS de Firebase no se manda en las pruebas: el código «123456» siempre es correcto.
vi.mock('../services/smsVerification', () => ({
  sendSmsCode: vi.fn(() => Promise.resolve({ confirm: vi.fn() })),
  confirmSmsCode: vi.fn(() => Promise.resolve('token-sms')),
  smsErrorCode: () => '',
}));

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
  await user.type(screen.getByLabelText('Correo (opcional)'), 'ana@ejemplo.com');
  await user.type(screen.getByLabelText('WhatsApp'), '8671234567');
};

const verifyWhatsApp = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Verificar' }));
  await user.type(await screen.findByLabelText('Código del SMS'), '123456');
  await user.click(screen.getByRole('button', { name: 'Confirmar' }));
  await screen.findByText(/WhatsApp verificado/);
};

describe('Cotizador', () => {
  beforeEach(() => {
    vi.spyOn(window, 'open').mockImplementation(() => null);
  });

  it('no deja cotizar sin verificar el WhatsApp', async () => {
    stubServer(() => jsonResponse({ folio: 'RC-1' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);
    await fillContact(user);

    expect(screen.getByRole('button', { name: 'Cotizar por WhatsApp' })).toBeDisabled();
    expect(screen.getByText('Verifica tu WhatsApp para cotizar.')).toBeInTheDocument();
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
    await user.type(screen.getByLabelText('WhatsApp'), '8671234567');
    await verifyWhatsApp(user);

    await user.click(screen.getByRole('button', { name: 'Cotizar por WhatsApp' }));

    expect(await screen.findByText('Escribe tu nombre.')).toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.quote))).toHaveLength(0);
  });

  it('envía la cotización y muestra el folio que devuelve el servidor', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'RC-2026-0042' }));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);
    await fillContact(user);
    await verifyWhatsApp(user);

    await user.click(screen.getByRole('button', { name: 'Cotizar por WhatsApp' }));

    const result = await screen.findByRole('status');
    expect(within(result).getByText('Solicitud de cotización RC-2026-0042')).toBeInTheDocument();
    const quoteCalls = fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.quote));
    expect(quoteCalls).toHaveLength(1);
    // La credencial del SMS viaja con la cotización y se abre WhatsApp con el folio.
    expect(String((quoteCalls[0] as unknown as [unknown, RequestInit | undefined])[1]?.body)).toContain('"verificacion":"token-sms"');
    expect(decodeURIComponent(String(vi.mocked(window.open).mock.calls[0]?.[0]))).toContain('RC-2026-0042');
    // La cotización enviada se vacía: los datos de contacto ya no están.
    expect(screen.queryByLabelText('Nombre')).not.toBeInTheDocument();
  });

  it('si el correo no sale, ofrece mandar la cotización por WhatsApp', async () => {
    stubServer(() => jsonResponse({}, 500));
    const user = userEvent.setup();
    renderWithProviders(<QuoteSection />);
    await addImportCrossing(user);
    await fillContact(user);
    await verifyWhatsApp(user);

    await user.click(screen.getByRole('button', { name: 'Cotizar por WhatsApp' }));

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
