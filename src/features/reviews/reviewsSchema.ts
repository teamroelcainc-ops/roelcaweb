import { z } from 'zod';

// Opiniones de clientes que Gerencia ya aprobó (GET /api/resenas, functions/api/resenas.js). La respuesta
// llega con nombres cortos en español (su contrato); aquí se valida y se pasa al modelo del sitio.

const reviewResponseSchema = z.object({
  /** Estrellas, de 1 a 5. */
  n: z.number().int().min(1).max(5),
  /** Comentario. */
  c: z.string().min(1),
  /** Firma que autorizó el cliente (nombre, iniciales o empresa). */
  firma: z.string(),
  /** AAAA-MM-DD. */
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
});

export type Review = {
  rating: number;
  comment: string;
  signature: string;
  /** AAAA-MM-DD. */
  date: string;
};

export const MAX_RATING = 5;

/**
 * Valida la respuesta del servidor. Una opinión mal formada se descarta sin tirar las demás; una respuesta
 * que no es una lista cuenta como «sin opiniones».
 */
export const parseReviews = (response: unknown): Review[] => {
  if (!Array.isArray(response)) return [];

  return response.flatMap((item: unknown) => {
    const result = reviewResponseSchema.safeParse(item);
    if (!result.success) return [];

    const { n, c, firma, fecha } = result.data;
    return [{ rating: n, comment: c, signature: firma, date: fecha.slice(0, 10) }];
  });
};
