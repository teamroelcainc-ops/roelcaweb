// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../../test/renderWithProviders';
import ServiceConfigurator from './ServiceConfigurator';

// Pedido de Roelca: en un movimiento, origen y destino son opcionales. Sin ellos el botón dice «Agregar con
// Distancia Normal» y la cotización lo lleva escrito; si escribe alguno, es el botón de siempre.
describe('Movimiento: origen y destino opcionales', () => {
  const armarMovimiento = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole('button', { name: 'Nuevo Laredo' }));
    await user.click(screen.getByRole('button', { name: 'Caja' }));
    await user.click(screen.getByRole('button', { name: 'Cargado' }));
  };

  it('sin origen ni destino se agrega con Distancia Normal', async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<ServiceConfigurator initialServiceType="localMove" onAdd={onAdd} />);
    await armarMovimiento(user);

    expect(screen.getByLabelText('Origen (opcional)')).not.toBeRequired();
    expect(screen.getByLabelText('Destino (opcional)')).not.toBeRequired();
    expect(screen.getByText('Si aún no los tienes, déjalos en blanco: lo cotizamos con distancia normal.')).toBeInTheDocument();
    expect(screen.getByText('Movimiento - Caja - Cargada - Nuevo Laredo - Distancia Normal')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '+ Agregar con Distancia Normal' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd.mock.calls[0]?.[0].legend).toEqual({
      es: 'Movimiento - Caja - Cargada - Nuevo Laredo - Distancia Normal',
      en: 'Local move - Dry van - Loaded - Nuevo Laredo - Normal distance',
    });
  });

  it('con origen y destino, el botón de siempre', async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<ServiceConfigurator initialServiceType="localMove" onAdd={onAdd} />);
    await armarMovimiento(user);
    await user.type(screen.getByLabelText('Origen (opcional)'), 'Patio Roelca');
    await user.type(screen.getByLabelText('Destino (opcional)'), 'Bodega 4');

    await user.click(screen.getByRole('button', { name: '+ Agregar a la cotización' }));

    expect(onAdd.mock.calls[0]?.[0].legend.es).toBe('Movimiento - Caja - Cargada - Nuevo Laredo - Patio Roelca a Bodega 4');
  });
});
