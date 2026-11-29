import { z } from 'zod';
import { API_ROUTES } from '../../../shared/constants/site';
import type { QuoteRequest } from '../utils/quoteRequest';

const quoteResponseSchema = z.object({ folio: z.string().min(1) });

/**
 * Envía la cotización: el servidor manda el correo a Roelca y la confirmación al cliente.
 * Devuelve el folio. Lanza un error si el servidor no respondió bien (quien llama ofrece WhatsApp).
 */
export const submitQuote = async (request: QuoteRequest): Promise<string> => {
  const response = await fetch(API_ROUTES.quote, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`La cotización no se pudo enviar (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return quoteResponseSchema.parse(body).folio;
};
