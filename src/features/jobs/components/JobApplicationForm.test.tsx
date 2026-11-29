// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { API_ROUTES } from '../../../shared/constants/site';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import { GENERAL_POOL_POSITION } from '../vacancies';
import JobApplicationForm from './JobApplicationForm';

const stubServer = (applicationResponse: () => Response) => {
  const fetchMock = vi.fn((input: RequestInfo | URL) =>
    Promise.resolve(String(input).includes(API_ROUTES.jobApplication) ? applicationResponse() : jsonResponse({}, 503)),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

const applicationCalls = (fetchMock: ReturnType<typeof stubServer>) =>
  fetchMock.mock.calls.filter(([input]) => String(input).includes(API_ROUTES.jobApplication));

const fillApplicant = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByRole('textbox', { name: /^Nombre completo/ }), 'Juan López');
  await user.type(screen.getByRole('textbox', { name: /^Teléfono/ }), '8671234567');
};

describe('Solicitud de empleo', () => {
  it('no se envía sin aceptar el aviso de privacidad', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'RH-1' }));
    const user = userEvent.setup();
    renderWithProviders(<JobApplicationForm initialPosition={GENERAL_POOL_POSITION} />);
    await fillApplicant(user);

    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    expect(await screen.findByText('Para enviar, acepta el aviso de privacidad.')).toBeInTheDocument();
    expect(applicationCalls(fetchMock)).toHaveLength(0);
  });

  it('avisa si falta el nombre o el teléfono', async () => {
    stubServer(() => jsonResponse({ folio: 'RH-1' }));
    const user = userEvent.setup();
    renderWithProviders(<JobApplicationForm initialPosition={GENERAL_POOL_POSITION} />);

    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    expect(await screen.findByText('Escribe tu nombre completo.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu teléfono.')).toBeInTheDocument();
  });

  it('envía la solicitud, muestra el folio y deja el formulario limpio', async () => {
    const fetchMock = stubServer(() => jsonResponse({ folio: 'RH-0007' }));
    const user = userEvent.setup();
    renderWithProviders(<JobApplicationForm initialPosition={GENERAL_POOL_POSITION} />);
    await fillApplicant(user);
    await user.click(screen.getByRole('checkbox', { name: /acepto el aviso de privacidad/ }));

    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    expect(await screen.findByText('Solicitud RH-0007 recibida')).toBeInTheDocument();
    expect(applicationCalls(fetchMock)).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: /^Nombre completo/ })).toHaveValue('');
  });

  it('si el envío falla, avisa y conserva lo escrito', async () => {
    stubServer(() => jsonResponse({}, 500));
    const user = userEvent.setup();
    renderWithProviders(<JobApplicationForm initialPosition={GENERAL_POOL_POSITION} />);
    await fillApplicant(user);
    await user.click(screen.getByRole('checkbox', { name: /acepto el aviso de privacidad/ }));

    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    expect(await screen.findByText(/No pudimos enviar tu solicitud/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Nombre completo/ })).toHaveValue('Juan López');
  });
});
