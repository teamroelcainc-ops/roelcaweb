import { json, esc, folio, sendMail, isEmail } from './_lib.js';

// POST /api/constancia  (JSON: tipo, solicitante, sobre, dato, contacto, lang)
// Laboral → MAIL_RH · Comercial → MAIL_ADMIN. Nunca confirma nada al solicitante: solo avisa al equipo.
export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return json({ error: 'json' }, 400); }
  const g = (k) => String(d[k] || '').slice(0, 500);
  if (!g('sobre') || !g('contacto')) return json({ error: 'datos' }, 400);
  const lab = g('tipo') !== 'comercial';
  const f = folio(lab ? 'CL' : 'CC');
  const to = lab ? (env.MAIL_RH || 'rh@roelca.com') : (env.MAIL_ADMIN || env.MAIL_RH || 'rh@roelca.com');
  await sendMail(env, {
    to: to.split(','),
    replyTo: isEmail(g('contacto')) ? g('contacto') : undefined,
    subject: `Solicitud de constancia ${lab ? 'laboral' : 'comercial'} ${f} · ${g('sobre')}`,
    html: `<h2>Constancia ${lab ? 'laboral' : 'comercial'} · ${f}</h2>
<p><b>Solicitante:</b> ${esc(g('solicitante'))}<br><b>Sobre:</b> ${esc(g('sobre'))}<br><b>${lab ? 'Puesto y periodo que declaró' : 'Relación que declaró'}:</b> ${esc(g('dato'))}<br><b>Enviar respuesta a:</b> ${esc(g('contacto'))}<br><b>Idioma:</b> ${esc(g('lang'))}</p>
<p>Al solicitante no se le confirmó nada en el chat. Si la relación existió, envía la constancia solo con datos estándar (${lab ? 'puesto y periodo' : 'tipo de relación y periodo'}). Si no existió, no es necesario responder. Guarda este correo como registro.</p>`,
  });
  return json({ folio: f });
}
