import { renderToString } from 'react-dom/server';
import App from './app/App';

/**
 * La página como texto HTML, en español y sin nada que dependa del visitante (fecha, idioma guardado,
 * datos en vivo). La usa scripts/prerender.mjs al compilar para que buscadores y vistas previas lean el
 * contenido sin ejecutar JavaScript. En el navegador, main.tsx la vuelve a pintar ya con todo.
 */
export const renderPage = (): string => renderToString(<App />);
