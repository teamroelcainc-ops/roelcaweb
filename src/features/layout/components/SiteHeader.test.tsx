// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APP_SIGN_IN_URL } from '../../../shared/constants/site';
import { LANGUAGE_STORAGE_KEY } from '../../../shared/i18n/language';
import { jsonResponse, renderWithProviders } from '../../../test/renderWithProviders';
import SiteHeader from './SiteHeader';

describe('Encabezado', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(jsonResponse({}, 503))),
    );
  });

  it('«Iniciar sesión» lleva a la aplicación', () => {
    renderWithProviders(<SiteHeader />);

    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', APP_SIGN_IN_URL);
  });

  it('cambia la página a inglés y recuerda la elección', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SiteHeader />);

    await user.click(screen.getByRole('button', { name: 'English' }));

    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(document.documentElement).toHaveAttribute('lang', 'en');
  });

  it('abre en el idioma que el visitante eligió la vez anterior', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');

    renderWithProviders(<SiteHeader />);

    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('muestra clima y tipo de cambio cuando el servidor los entrega', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(jsonResponse({ clima: { temp: 20, desc: 'Despejado' }, dof: { valor: 17.5 } }))),
    );

    renderWithProviders(<SiteHeader />);

    expect(await screen.findByText(/17\.5/)).toBeInTheDocument();
    expect(screen.getByText(/20 °C/)).toBeInTheDocument();
  });
});
