import { useMemo } from 'react';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import { VACANCIES } from '../vacancies';
import type { Vacancy } from '../vacancies';

/**
 * Las vacantes publicadas desde RoelcApp → «Página Web» (Bolsa de trabajo); si no hay nada publicado, la lista de
 * `vacancies.ts`. Las usan la sección y el formulario, para que el puesto elegido sea siempre uno de la lista.
 */
export const useVacancies = (): readonly Vacancy[] => {
  const published = useSiteContent().jobs;
  return useMemo(
    () => (published ? published.vacancies.map((vacancy, index) => ({ id: `vacante-${index + 1}`, ...vacancy })) : VACANCIES),
    [published],
  );
};
