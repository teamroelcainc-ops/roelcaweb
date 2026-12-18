// @vitest-environment jsdom
// Cuenta Espejo, resultado (pedido de Roelca, 17-dic): el estatus va en la etiqueta junto a la referencia, y
// «¿Quieres ver más?» solo lleva su título y el botón «Iniciar sesión».
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { APP_SIGN_IN_URL } from '../../../shared/constants/site';
import { renderWithProviders } from '../../../test/renderWithProviders';
import type { TrackingResult } from '../trackingSchema';
import TrackingForm from './TrackingForm';

const ENCONTRADO: TrackingResult = {
  kind: 'found',
  shipment: {
    reference: 'LO-171226-001',
    status: 'En Tránsito (a Aduana Mx)',
    stage: 'enProceso',
    service: 'Cruce de Exportación - Caja - Cargado - 240 NLD - Nuevo Laredo - Laredo',
    serviceDate: '2026-12-17',
    updatedAt: '2026-12-17T09:09',
  },
};

vi.mock('../services/trackingService', () => ({ lookUpShipment: vi.fn(() => Promise.resolve(ENCONTRADO)) }));

const consultar = async () => {
  const user = userEvent.setup();
  renderWithProviders(<TrackingForm />);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Tipo de servicio de la referencia' }), 'LO');
  await user.type(screen.getByRole('textbox', { name: 'Número de la referencia' }), '171226-001');
  await user.type(screen.getByRole('textbox', { name: /^Remolque/ }), '123456');
  await user.click(screen.getByRole('button', { name: 'Consultar' }));
  return screen.findByText('LO-171226-001');
};

describe('Cuenta Espejo › resultado', () => {
  it('el estatus va en la etiqueta junto a la referencia, con su etapa para lectores de pantalla', async () => {
    const referencia = await consultar();
    const etiqueta = referencia.closest('header')?.querySelector('.tracking-status__stage');

    expect(etiqueta).toHaveTextContent('En proceso: En Tránsito (a Aduana Mx)');
    expect(etiqueta).toHaveClass('tracking-status__stage--active');
    // El estatus ya no se repite debajo de la referencia.
    expect(screen.getAllByText('En Tránsito (a Aduana Mx)', { exact: false })).toHaveLength(1);
  });

  it('«¿Quieres ver más?» solo trae su título y «Iniciar sesión»', async () => {
    await consultar();
    const recuadro = screen.getByText('¿Quieres ver más?').parentElement as HTMLElement;

    expect(recuadro.querySelectorAll('p')).toHaveLength(1);
    expect(recuadro).not.toHaveTextContent('ubicación satelital');
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', APP_SIGN_IN_URL);
  });
});
