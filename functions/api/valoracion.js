import { json, esc, sendMail, sign } from './_lib.js';

// POST /api/valoracion  (JSON: ref, n 1-5, c comentario, pub, firma, t token, lang)
// Guarda en KV (binding RESENAS) como pendiente y avisa a Gerencia con enlaces de Aprobar / No publicar.
// Si RATE_KEY está definida, el enlace que recibe el cliente debe traer t = sign(RATE_KEY, ref).
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ error: 'json' }, 400); }
  const ref = String(d.ref || '').toUpperCase().slice(0, 40);
  const n = Math.round(Number(d.n));
  if (!ref || !(n >= 1 && n <= 5)) return json({ error: 'datos' }, 400);
  if (env.RATE_KEY && String(d.t || '') !== (await sign(env.RATE_KEY, ref))) return json({ error: 'enlace' }, 403);
  const c = String(d.c || '').slice(0, 600).trim();
  const pub = !!d.pub && !!c;
  const firma = String(d.firma || '').slice(0, 80);
  if (env.RESENAS) {
    const prev = await env.RESENAS.get('r:' + ref);
    if (prev) return json({ ok: true, dup: true });
    await env.RESENAS.put('r:' + ref, '1');
  }
  const id = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const item = { id, ref, n, c, firma, fecha: new Date().toISOString().slice(0, 10), lang: d.lang === 'en' ? 'en' : 'es' };
  if (pub && env.RESENAS) await env.RESENAS.put('p:' + id, JSON.stringify(item));
  const base = new URL(request.url).origin + '/api/aprobar';
  const s = pub && env.APPROVE_KEY ? await sign(env.APPROVE_KEY, id) : '';
  const links = s ? `<p><a href="${base}?id=${id}&a=ok&s=${s}">✅ Aprobar y publicar</a> &nbsp; · &nbsp; <a href="${base}?id=${id}&a=no&s=${s}">No publicar</a></p>` : '';
  await sendMail(env, {
    to: (env.MAIL_GERENCIA || 'gerencia@roelca.com').split(','),
    subject: `${n <= 3 ? '⚠ ' : ''}Valoración ${'★'.repeat(n)} · ${ref}`,
    html: `<h2>${'★'.repeat(n)}${'☆'.repeat(5 - n)} · ${esc(ref)}</h2><p style="white-space:pre-wrap">${esc(c) || '(sin comentario)'}</p><p><b>Firma:</b> ${esc(firma) || '—'}<br><b>¿Autoriza publicar?</b> ${pub ? 'Sí' : 'No'}</p>${n <= 3 ? '<p><b>Al cliente se le dijo que Gerencia lo contactará para dar seguimiento.</b></p>' : ''}${links}`,
  });
  return json({ ok: true });
}
