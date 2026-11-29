// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import Assistant from './Assistant';

const openAssistant = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Abrir el asistente Roelca' }));
  return screen.getByRole('dialog', { name: 'Asistente Roelca' });
};

describe('Asistente', () => {
  beforeEach(() => {
    // Sin datos en vivo: el asistente trabaja con lo que ya sabe.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(jsonResponse({}, 503))),
    );
  });

  it('abre con el cursor listo para escribir y con preguntas sugeridas', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Assistant />);

    const panel = await openAssistant(user);

    expect(within(panel).getByRole('textbox', { name: '¿Cómo puedo ayudarte?' })).toHaveFocus();
    expect(within(panel).getByRole('button', { name: '¿Cuánto cuesta un cruce?' })).toBeInTheDocument();
  });

  it('contesta una pregunta sugerida', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Assistant />);
    const panel = await openAssistant(user);

    await user.click(within(panel).getByRole('button', { name: '¿Cuánto cuesta un cruce?' }));

    const conversation = within(panel).getByRole('log');
    expect(within(conversation).getByText('¿Cuánto cuesta un cruce?')).toBeInTheDocument();
    expect(await within(conversation).findByText(/no doy precios aquí/)).toBeInTheDocument();
  });

  it('contesta lo que el visitante escribe y conserva la conversación al cerrar y volver a abrir', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Assistant />);
    const panel = await openAssistant(user);

    await user.type(within(panel).getByRole('textbox', { name: '¿Cómo puedo ayudarte?' }), 'donde estan{Enter}');
    expect(await within(panel).findByText(/Mar de las Antillas/)).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Cerrar asistente' }));
    expect(screen.queryByRole('dialog', { name: 'Asistente Roelca' })).not.toBeInTheDocument();

    const reopenedPanel = await openAssistant(user);
    expect(within(reopenedPanel).getByText('donde estan')).toBeInTheDocument();
    expect(within(reopenedPanel).getByText(/Mar de las Antillas/)).toBeInTheDocument();
  });

  it('una queja cierra el chat para abrir el buzón', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Assistant />);
    const panel = await openAssistant(user);

    await user.type(within(panel).getByRole('textbox', { name: '¿Cómo puedo ayudarte?' }), 'Tengo una queja{Enter}');

    // El buzón ocupa el lugar del chat: solo hay una cosa abierta a la vez.
    await vi.waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Asistente Roelca' })).not.toBeInTheDocument();
    });
  });
});
