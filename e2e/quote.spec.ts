import { expect, test } from '@playwright/test';
import { mockApi } from './server';

test.describe('Cotización', () => {
  test('desde una tarjeta de Servicio hasta el folio', async ({ page }) => {
    await mockApi(page, { quoteFolio: 'RC-2026-0042' });
    await page.goto('/');

    await page
      .locator('#servicio')
      .getByRole('link', { name: /Fletes/ })
      .click();

    const quote = page.locator('#portal');
    await expect(quote.getByRole('button', { name: 'Flete', exact: true })).toHaveAttribute('aria-pressed', 'true');

    // Un cruce es más corto de armar: se cambia el servicio y se contesta cada pregunta.
    await quote.getByRole('button', { name: 'Cruce', exact: true }).click();
    await quote.getByRole('button', { name: 'Importación' }).click();
    await quote.getByRole('button', { name: '240 - Laredo' }).click();
    await quote.getByRole('button', { name: 'Cargado' }).click();
    await quote.getByRole('button', { name: 'Caja', exact: true }).click();
    await quote.getByRole('button', { name: '+ Agregar a la cotización' }).click();
    await expect(quote.getByText(/Tu cotización · 1 servicio/)).toBeVisible();

    await quote.getByLabel('Nombre').fill('Ana Pérez');
    await quote.getByLabel('Correo').fill('ana@ejemplo.com');
    await quote.getByLabel('WhatsApp').fill('8671234567');
    await quote.getByRole('checkbox', { name: /acepto el aviso de privacidad/ }).check();
    await quote.getByRole('button', { name: 'Solicitar cotización' }).click();

    await expect(quote.getByRole('status')).toContainText('Solicitud RC-2026-0042 enviada a ana@ejemplo.com');
  });

  test('si el correo no sale, queda el camino por WhatsApp', async ({ page }) => {
    await mockApi(page);
    await page.goto('/#portal');

    const quote = page.locator('#portal');
    await quote.getByRole('button', { name: 'Cruce', exact: true }).click();
    await quote.getByRole('button', { name: 'Exportación' }).click();
    await quote.getByRole('button', { name: '800 - Colombia' }).click();
    await quote.getByRole('button', { name: 'Vacío' }).click();
    await quote.getByRole('button', { name: 'Caja', exact: true }).click();
    await quote.getByRole('button', { name: '+ Agregar a la cotización' }).click();

    await quote.getByLabel('Nombre').fill('Ana Pérez');
    await quote.getByLabel('Correo').fill('ana@ejemplo.com');
    await quote.getByLabel('WhatsApp').fill('8671234567');
    await quote.getByRole('checkbox', { name: /acepto el aviso de privacidad/ }).check();
    await quote.getByRole('button', { name: 'Solicitar cotización' }).click();

    await expect(quote.getByRole('status')).toContainText('No pudimos enviar tu solicitud por correo');
    await expect(quote.getByRole('link', { name: 'Enviar por WhatsApp' })).toHaveAttribute('href', /wa\.me\/528671964690/);
  });
});
