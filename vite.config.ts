import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Lo que hay en public/ se copia tal cual a dist/ (redirecciones, cabeceras, robots, sitemap, página 404).
// Las imágenes se importan desde src/.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
  // Las pruebas de reglas corren en Node. Las de componentes (.test.tsx) piden jsdom en su primera línea.
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'], setupFiles: ['src/test/setup.ts'] },
});
