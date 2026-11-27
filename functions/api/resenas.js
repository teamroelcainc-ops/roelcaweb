import { json } from './_lib.js';

// GET /api/resenas → comentarios aprobados por Gerencia (los 9 más recientes). Solo publica nombre/iniciales que autorizó el cliente.
export async function onRequestGet({ env }) {
  if (!env.RESENAS) return json([]);
  const { keys } = await env.RESENAS.list({ prefix: 'a:' });
  const items = (await Promise.all(keys.map((k) => env.RESENAS.get(k.name, 'json')))).filter(Boolean);
  items.sort((x, y) => (x.fecha < y.fecha ? 1 : -1));
  return json(items.slice(0, 9).map(({ n, c, firma, fecha }) => ({ n, c, firma, fecha })), 200, { 'Cache-Control': 'public, max-age=300' });
}
