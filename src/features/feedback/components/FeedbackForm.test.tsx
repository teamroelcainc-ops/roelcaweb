// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { API_ROUTES } from '../../../shared/constants/site';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import FeedbackForm from './FeedbackForm';

const stubServer = (feedbackResponse: () => Response) => {
  const fetchMock = vi.fn((input: RequestInfo | URL) =>
    Promise.resolve(String(input).includes(API_ROUTES.feedback) ? feedbackResponse() : jsonResponse({}, 503)),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const feedbackCalls = (fetchMock: ReturnType<typeof stubServer>) =>
  fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.feedback));

describe('Buzón', () => {
  it('no envía un mensaje vacío', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'BZ-1' }));
    const user = userEvent.setup();
    renderWithProviders(<FeedbackForm />);

    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByText('Escribe tu mensaje.')).toBeInTheDocument();
    expect(feedbackCalls(fetchMock)).toHaveLength(0);
  });

  it('envía una sugerencia anónima y muestra el folio', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'BZ-0042' }));
    const user = userEvent.setup();
    renderWithProviders(<FeedbackForm />);

    await user.type(screen.getByRole('textbox', { name: /Qué te gustaría que mejoráramos/ }), 'Avisar por WhatsApp al cruzar.');
    await user.click(screen.getByRole('checkbox', { name: /Leí y acepto/ }));
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByRole('status')).toHaveTextContent('folio BZ-0042');
    expect(feedbackCalls(fetchMock)).toHaveLength(1);
  });

  it('una queja pide los datos para que Gerencia pueda contactar', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'BZ-1' }));
    const user = userEvent.setup();
    renderWithProviders(<FeedbackForm />);

    await user.click(screen.getByRole('radio', { name: 'Queja' }));
    await user.type(screen.getByRole('textbox', { name: /Qué pasó/ }), 'La caja llegó tarde.');
    await user.click(screen.getByRole('button', { name: 'Enviar queja' }));

    expect(await screen.findByText('Escribe tu nombre.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu empresa.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu teléfono.')).toBeInTheDocument();
    expect(feedbackCalls(fetchMock)).toHaveLength(0);
  });

  it('si el envío falla, avisa y conserva lo escrito', async () => {
    stubServer(() => jsonResponse({}, 500));
    const user = userEvent.setup();
    renderWithProviders(<FeedbackForm />);
    const message = screen.getByRole('textbox', { name: /Qué te gustaría que mejoráramos/ });

    await user.type(message, 'Avisar por WhatsApp al cruzar.');
    await user.click(screen.getByRole('checkbox', { name: /Leí y acepto/ }));
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByText(/No pudimos enviar tu mensaje/)).toBeInTheDocument();
    expect(message).toHaveValue('Avisar por WhatsApp al cruzar.');
  });
});
