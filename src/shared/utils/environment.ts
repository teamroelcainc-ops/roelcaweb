/**
 * ¿El código corre en el navegador? Al compilar, la página también se pinta una vez fuera del navegador
 * para dejar su contenido escrito en index.html (scripts/prerender.mjs); ahí no existen `window` ni la
 * fecha del visitante.
 */
export const IS_BROWSER = typeof window !== 'undefined';
