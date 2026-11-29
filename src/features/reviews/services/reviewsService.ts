import { API_ROUTES } from '../../../shared/constants/site';
import { parseReviews } from '../reviewsSchema';
import type { Review } from '../reviewsSchema';

/** Las opiniones aprobadas más recientes (el servidor manda hasta 9 y las guarda en caché 5 minutos). */
export const fetchReviews = async (signal: AbortSignal): Promise<Review[]> => {
  const response = await fetch(API_ROUTES.reviews, { signal });

  if (!response.ok) {
    throw new Error(`Las opiniones no respondieron (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return parseReviews(body);
};
