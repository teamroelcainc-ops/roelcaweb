// @vitest-environment jsdom
// Cuenta Espejo: «Iniciar sesión» en el encabezado, junto a «Cerrar» (pedido de Roelca, 17-dic).
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { APP_SIGN_IN_URL } from '../../../shared/constants/site';
import { renderWithProviders } from '../../../test/renderWithProviders';
import TrackingDialog from './TrackingDialog';

describe('TrackingDialog', () => {
  it('«Iniciar sesión» va a RoelcApp y está en el encabezado, antes de «Cerrar»', () => {
    renderWithProviders(<TrackingDialog />);

    // La ventana está cerrada (no se abrió): sus botones existen, pero ocultos.
    const signIn = screen.getByRole('link', { hidden: true, name: 'Iniciar sesión' });
    const close = screen.getByRole('button', { hidden: true, name: 'Cerrar' });

    expect(signIn).toHaveAttribute('href', APP_SIGN_IN_URL);
    expect(signIn.closest('header')).toBe(close.closest('header'));
    expect(signIn.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
