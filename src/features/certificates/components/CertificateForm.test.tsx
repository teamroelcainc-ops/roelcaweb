// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { API_ROUTES } from '../../../shared/constants/site';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import CertificateForm from './CertificateForm';

const stubServer = (certificateResponse: () => Response) => {
  const fetchMock = vi.fn((input: RequestInfo | URL) =>
    Promise.resolve(String(input).includes(API_ROUTES.certificate) ? certificateResponse() : jsonResponse({}, 503)),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const certificateCalls = (fetchMock: ReturnType<typeof stubServer>) =>
  fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.certificate));

describe('Constancias', () => {
  it('avisa qué falta y no envía nada', async () => {
    const fetchMock = stubServer(() => jsonResponse({ ok: true, folio: 'CT-1' }));
    const user = userEvent.setup();
    renderWithProviders(<CertificateForm />);

    await user.click(screen.getByRole('button', { name: 'Solicitar constancia' }));

    expect(await screen.findByText('Escribe tu nombre y tu empresa.')).toBeInTheDocument();
    expect(screen.getByText('Escribe a dónde te respondemos.')).toBeInTheDocument();
    expect(certificateCalls(fetchMock)).toHaveLength(0);
  });

  it('una constancia laboral se agradece sin confirmar que la persona trabajó en Roelca', async () => {
    const fetchMock = stubServer(() => jsonResponse({ ok: true, folio: 'CT-1' }));
    const user = userEvent.setup();
    renderWithProviders(<CertificateForm />);

    await user.type(screen.getByRole('textbox', { name: /Cuál es tu nombre/ }), 'Ana Pérez, Banco del Norte');
    await user.type(screen.getByRole('textbox', { name: /nombre completo de la persona/ }), 'Juan López');
    await user.type(screen.getByRole('textbox', { name: /Qué puesto/ }), 'Operador, 2020 a 2023');
    await user.type(screen.getByRole('textbox', { name: /A qué correo o WhatsApp/ }), 'ana@ejemplo.com');
    await user.click(screen.getByRole('checkbox', { name: /Leí y acepto/ }));
    await user.click(screen.getByRole('button', { name: 'Solicitar constancia' }));

    const sent = await screen.findByRole('status');
    expect(sent).toHaveTextContent('de haber existido una relación laboral');
    expect(sent).toHaveTextContent('ana@ejemplo.com');
    expect(certificateCalls(fetchMock)).toHaveLength(1);
  });

  it('la constancia comercial pregunta por la relación con opciones, no con texto libre', async () => {
    stubServer(() => jsonResponse({ ok: true, folio: 'CT-1' }));
    const user = userEvent.setup();
    renderWithProviders(<CertificateForm />);

    await user.click(screen.getByRole('radio', { name: 'Comercial' }));

    expect(screen.getByRole('radio', { name: 'Cliente' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Proveedor' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /Qué puesto/ })).not.toBeInTheDocument();
  });
});
