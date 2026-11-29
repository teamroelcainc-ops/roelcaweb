// Escribe el contenido de la página dentro de dist/index.html. Corre al final de `npm run build`:
//   1) `vite build` deja dist/ (la página que carga el navegador);
//   2) `vite build --ssr` deja dist-prerender/ (la misma página, lista para pintarse desde Node);
//   3) este archivo la pinta y la mete en dist/index.html. Luego borra dist-prerender/.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_MARKER = '<div id="root"></div>';

const pagePath = fileURLToPath(new URL('../dist/index.html', import.meta.url));
const prerenderFolder = fileURLToPath(new URL('../dist-prerender/', import.meta.url));

const { renderPage } = await import(pathToFileURL(`${prerenderFolder}entry-prerender.js`).href);

const page = await readFile(pagePath, 'utf8');

if (!page.includes(ROOT_MARKER)) {
  throw new Error(`dist/index.html no tiene ${ROOT_MARKER}: no se puede escribir el contenido.`);
}

const content = renderPage();

if (!content.includes('<h1')) {
  throw new Error('La página se pintó sin título principal: algo falló al generarla.');
}

await writeFile(
  pagePath,
  page.replace(ROOT_MARKER, () => `<div id="root">${content}</div>`),
);
await rm(prerenderFolder, { force: true, recursive: true });

process.stdout.write(`Contenido escrito en dist/index.html (${Math.round(content.length / 1024)} KB).\n`);
