import { expect, test } from '@playwright/test';
import { mockApi } from './server';

test.describe('Sitio', () => {
  test('«Iniciar sesión» lleva a la aplicación', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');

    await expect(page.getByRole('link', { name: 'Iniciar sesión' })).toHaveAttribute('href', 'https://app.roelca.com/?entrar=1');
  });

  test('un enlace directo a una sección baja hasta ella', async ({ page }) => {
    await mockApi(page);
    await page.goto('/#contacto');

    await expect(page.locator('#contacto')).toBeInViewport();
  });

  test('la liga vieja del aviso de privacidad abre el aviso', async ({ page }) => {
    await mockApi(page);
    await page.goto('/#privacidad');

    await expect(page.getByRole('dialog', { name: /Aviso de privacidad/ })).toBeVisible();
  });

  test('el idioma elegido se conserva al volver a entrar', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');

    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('We cross your freight on time');

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('We cross your freight on time');
  });

  test('la página no se desborda hacia los lados', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');

    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflows).toBe(false);
  });

  test('una queja escrita al asistente abre el buzón', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');

    await page.getByRole('button', { name: 'Abrir el asistente Roelca' }).click();
    const question = page.getByRole('textbox', { name: '¿Cómo puedo ayudarte?' });
    await question.fill('Tengo una queja');
    await question.press('Enter');

    await expect(page.getByRole('dialog', { name: 'Buzón' })).toBeVisible();
  });
});

test.describe('Sin JavaScript (lo que lee un buscador)', () => {
  test.use({ javaScriptEnabled: false });

  test('el contenido ya viene escrito en la página', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Cruzamos tu carga a tiempo');
    await expect(page.locator('#faq summary').first()).toBeVisible();
    await expect(page.locator('#contacto')).toBeAttached();
  });
});

test.describe('Preguntas frecuentes', () => {
  test('sin opiniones publicadas, no quedan pegadas al cotizador', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');

    const gap = await page.locator('#faq').evaluate((section) => {
      const heading = section.querySelector('h2');
      return heading ? heading.getBoundingClientRect().top - section.getBoundingClientRect().top : 0;
    });
    expect(gap).toBeGreaterThan(40);
  });
});
