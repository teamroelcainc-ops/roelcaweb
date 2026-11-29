import { useSyncExternalStore } from 'react';

const subscribeToHashChange = (onChange: () => void): (() => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

/**
 * ¿La dirección apunta a esa sección (`#empleo`)? Sirve para las secciones que solo se muestran cuando
 * alguien llega a ellas por su enlace.
 */
export const useIsHashActive = (sectionId: string): boolean =>
  useSyncExternalStore(
    subscribeToHashChange,
    () => window.location.hash === `#${sectionId}`,
    () => false,
  );
