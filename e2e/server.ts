import type { Page } from '@playwright/test';

type ApiReplies = {
  /** Folio que devuelve la cotización; sin él, el servidor falla. */
  quoteFolio?: string;
  /** Folio que devuelve el buzón. */
  feedbackFolio?: string;
};

/**
 * El servidor de mentira. Todo /api/* contesta «sin servicio» salvo lo que la prueba pida. Así ninguna
 * prueba manda un correo de verdad.
 */
export const mockApi = async (page: Page, replies: ApiReplies = {}): Promise<void> => {
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;

    if (path === '/api/cotizacion' && replies.quoteFolio) {
      await route.fulfill({ json: { folio: replies.quoteFolio } });
      return;
    }

    if (path === '/api/buzon' && replies.feedbackFolio) {
      await route.fulfill({ json: { folio: replies.feedbackFolio } });
      return;
    }

    await route.fulfill({ status: 503, json: {} });
  });
};
