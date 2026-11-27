import { json, esc, folio, sendMail, isEmail } from './_lib.js';

// POST /api/buzon  (JSON: folio, tipo: queja|sugerencia|felicitacion, mensaje, contacto, lang) → correo a Gerencia
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ error: 'json' }, 400); }
  const g = (k) => String(d[k] || '').slice(0, 3000);
  const tipo = ['queja', 'sugerencia', 'felicitacion'].includes(g('tipo')) ? g('tipo') : 'sugerencia';
  if (!g('mensaje')) return json({ error: 'datos' }, 400);
  const f = /^BZ-\d{4}$/.test(g('folio')) ? g('folio') : folio('BZ');
  const label = { queja: 'Queja', sugerencia: 'Sugerencia', felicitacion: 'Felicitación' }[tipo];
  await sendMail(env, {
    to: (env.MAIL_GERENCIA || 'gerencia@roelca.com').split(','),
    replyTo: isEmail(g('contacto')) ? g('contacto') : undefined,
    subject: `${tipo === 'queja' ? '⚠ ' : ''}Buzón · ${label} ${f}`,
    html: `<h2>${label} · ${f}</h2><p style="white-space:pre-wrap">${esc(g('mensaje'))}</p><p><b>Contacto:</b> ${esc(g('contacto')) || 'Anónimo'}<br><b>Idioma:</b> ${esc(g('lang'))}</p>${tipo === 'queja' ? '<p>Al cliente se le dijo que Gerencia lo contactará para dar seguimiento.</p>' : ''}`,
  });
  return json({ folio: f });
}
