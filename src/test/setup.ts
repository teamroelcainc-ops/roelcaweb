// Preparación de las pruebas de componentes (las que corren con jsdom).
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();

  // Las pruebas de reglas corren sin navegador: ahí no hay almacenamiento que limpiar.
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
});
