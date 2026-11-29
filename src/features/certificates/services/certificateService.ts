import { z } from 'zod';
import { API_ROUTES } from '../../../shared/constants/site';
import type { CertificateRequest } from '../utils/certificateRequest';

const certificateResponseSchema = z.object({ folio: z.string().min(1) });

/**
 * Avisa a Recursos Humanos (laboral) o a Administración (comercial) de la solicitud. Devuelve el folio.
 * Lanza un error si el servidor no respondió bien.
 */
export const submitCertificateRequest = async (request: CertificateRequest): Promise<string> => {
  const response = await fetch(API_ROUTES.certificate, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`La solicitud de constancia no se pudo enviar (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return certificateResponseSchema.parse(body).folio;
};
