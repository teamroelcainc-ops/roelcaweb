import { sign } from './_lib.js';

// GET /api/aprobar?id=..&a=ok|no&s=firma  (enlace del correo de Gerencia)
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const id = u.searchParams.get('id') || '', a = u.searchParams.get('a'), s = u.searchParams.get('s') || '';
  const page = (msg) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:18px system-ui;padding:40px;text-align:center"><p>${msg}</p><p><a href="/#opiniones">Ver opiniones</a></p>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  if (!env.APPROVE_KEY || !env.RESENAS || s !== (await sign(env.APPROVE_KEY, id))) return page('Enlace no válido.');
  const v = await env.RESENAS.get('p:' + id);
  if (!v) return page('Este comentario ya fue revisado.');
  await env.RESENAS.delete('p:' + id);
  if (a === 'ok') { await env.RESENAS.put('a:' + id, v); return page('Publicado en la página. ✅'); }
  return page('Listo, no se publicará.');
}
