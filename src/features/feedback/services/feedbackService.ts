import { z } from 'zod';
import { API_ROUTES } from '../../../shared/constants/site';

const feedbackResponseSchema = z.object({ folio: z.string().min(1) });

/**
 * Envía la queja, sugerencia o felicitación a Gerencia. Devuelve el folio que le pone el servidor.
 * Lanza un error si el servidor no respondió bien.
 */
export const submitFeedback = async (formData: FormData): Promise<string> => {
  // Sin Content-Type: el navegador pone el de multipart con su separador.
  const response = await fetch(API_ROUTES.feedback, { method: 'POST', body: formData });

  if (!response.ok) {
    throw new Error(`El buzón no se pudo enviar (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return feedbackResponseSchema.parse(body).folio;
};
