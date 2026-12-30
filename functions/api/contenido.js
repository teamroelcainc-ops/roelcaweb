import { json } from './_lib.js';

// GET /api/contenido -> los textos que el Admin publicó en RoelcApp → Configuración → «Página Web».
// Los lee de la función pública de solo lectura `contenidoWeb` (Firebase) y los guarda 2 minutos en Cloudflare.
// Si no responde, contesta `contenido: null` sin guardarlo: la página muestra su texto de siempre.
const ORIGEN = 'https://us-central1-roelcaapp.cloudfunctions.net/contenidoWeb';
const SEGUNDOS_CACHE = 120;

export async function onRequestGet({ request, waitUntil }) {
  const cache = caches.default, key = new Request(new URL('/api/contenido', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  try {
    const r = await fetch(ORIGEN, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error('contenido ' + r.status);
    const d = await r.json();
    const res = json({ version: Number(d?.version) || 0, contenido: d?.contenido ?? null }, 200, { 'Cache-Control': `public, max-age=${SEGUNDOS_CACHE}` });
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch {
    return json({ version: 0, contenido: null }, 200, { 'Cache-Control': 'no-store' });
  }
}
