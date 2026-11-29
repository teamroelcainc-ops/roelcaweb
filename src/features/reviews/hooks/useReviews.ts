import { useEffect, useState } from 'react';
import { fetchReviews } from '../services/reviewsService';
import type { Review } from '../reviewsSchema';

/**
 * Opiniones aprobadas. Mientras cargan, si no hay o si el servidor falla, la lista está vacía: la sección
 * de opiniones es un extra y simplemente no se muestra.
 */
export const useReviews = (): readonly Review[] => {
  const [reviews, setReviews] = useState<readonly Review[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    const loadReviews = async () => {
      try {
        setReviews(await fetchReviews(controller.signal));
      } catch {
        // Sin conexión o servidor caído: la página sigue sin la sección.
      }
    };

    void loadReviews();

    return () => controller.abort();
  }, []);

  return reviews;
};
