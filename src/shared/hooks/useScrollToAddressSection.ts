import { useEffect } from 'react';

/**
 * Al cargar la página con una sección en la dirección (`/#contacto`), baja hasta ella. El navegador lo
 * intenta solo, pero antes de que React pinte las secciones, así que no encuentra a dónde ir. Así llegan
 * las ligas del sitio anterior (`public/_redirects`) y las que la gente comparte.
 */
export const useScrollToAddressSection = (): void => {
  useEffect(() => {
    const sectionId = decodeURIComponent(window.location.hash.slice(1));
    if (!sectionId) return;

    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);
};
