import { z } from 'zod';
import { API_ROUTES } from '../../../shared/constants/site';

const applicationResponseSchema = z.object({ folio: z.string().min(1) });

/**
 * Envía la solicitud de empleo (con el currículum, si lo hay) a Recursos Humanos. Devuelve el folio.
 * Lanza un error si el servidor no respondió bien.
 */
export const submitJobApplication = async (formData: FormData): Promise<string> => {
  // Sin Content-Type: el navegador pone el de multipart con su separador.
  const response = await fetch(API_ROUTES.jobApplication, { method: 'POST', body: formData });

  if (!response.ok) {
    throw new Error(`La solicitud de empleo no se pudo enviar (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return applicationResponseSchema.parse(body).folio;
};
