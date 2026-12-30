import { json, esc, folio, sendMail, isEmail } from './_lib.js';

// POST /api/cotizacion  { lang, servicios:[{leyenda_es, leyenda_en, detalle}], contacto:{nombre, empresa, correo, whatsapp} }
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'json' }, 400); }
  const c = b.contacto || {};
  const servicios = Array.isArray(b.servicios) ? b.servicios.slice(0, 20) : [];
  if (!servicios.length || !c.nombre || !isEmail(c.correo) || !c.whatsapp) return json({ error: 'datos' }, 400);
  const en = b.lang === 'en';
  const f = folio('COT');
  const lista = servicios.map((s, i) => `<li><b>${esc(en ? s.leyenda_en : s.leyenda_es)}</b>${s.detalle ? `<br><span style="color:#555;white-space:pre-line">${esc(s.detalle)}</span>` : ''}</li>`).join('');

  // El WhatsApp del cliente llega con su lada (+52 / +1): se abre directo en WhatsApp desde el correo.
  const digitosWhatsApp = String(c.whatsapp).replace(/\D/g, '');
  const whatsAppCliente = digitosWhatsApp.length >= 11 ? `<a href="https://wa.me/${digitosWhatsApp}">${esc(c.whatsapp)}</a>` : esc(c.whatsapp);

  // 1) Aviso interno a Roelca
  await sendMail(env, {
    to: (env.MAIL_COTIZACIONES || 'cotizaciones@roelca.com').split(','),
    replyTo: c.correo,
    subject: `Nueva cotización ${f} · ${c.empresa || c.nombre} · ${servicios.length} servicio(s)`,
    html: `<h2>Cotización ${f}</h2><p><b>${esc(c.nombre)}</b> ${c.empresa ? '· ' + esc(c.empresa) : ''}<br>Correo: ${esc(c.correo)}<br>WhatsApp: ${whatsAppCliente}<br>Idioma: ${en ? 'inglés' : 'español'}</p><ol>${lista}</ol>`,
  });
  // 2) Confirmación al cliente. Pedido de Roelca: «te enviará la cotización» (no «el precio») y «¿Te urge?» con su WhatsApp.
  const whatsApp = '<a href="https://wa.me/528671964690">+52 867 196 4690</a>';
  await sendMail(env, {
    to: c.correo,
    replyTo: env.MAIL_COTIZACIONES || 'cotizaciones@roelca.com',
    subject: en ? `Your quote request ${f} · Roelca` : `Tu solicitud de cotización ${f} · Roelca`,
    html: en
      ? `<p>Hi ${esc(c.nombre)}, we received your request:</p><ol>${lista}</ol><p>A Roelca representative will send you the quote shortly. In a hurry? Message us on WhatsApp at ${whatsApp}.</p>`
      : `<p>Hola ${esc(c.nombre)}, recibimos tu solicitud:</p><ol>${lista}</ol><p>Un ejecutivo de Roelca te enviará la cotización en breve. ¿Te urge? Mándanos un WhatsApp al ${whatsApp}.</p>`,
  });
  // 3) Fase 2: registrar en RoelcApp (si ya existe el webhook)
  if (env.ROELCAPP_WEBHOOK) {
    await fetch(env.ROELCAPP_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Roelca-Key': env.ROELCAPP_KEY || '' }, body: JSON.stringify({ tipo: 'cotizacion', folio: f, ...b }) }).catch(() => {});
  }
  return json({ folio: f });
}
