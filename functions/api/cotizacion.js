import { json, esc, folio, sendMail, isEmail, plantillaCliente, primerCorreo, enlaceConfirmarCorreo } from './_lib.js';
import { telefonoVerificado } from './verificarSms.js';

// WhatsApp como enlace que abre el chat (wa.me usa el número internacional sin "+").
const waLink = (numero) => {
  const digitos = String(numero || '').replace(/\D/g, '');
  return digitos.length >= 11 ? `<a href="https://wa.me/${digitos}">${esc(numero)}</a>` : esc(numero);
};

// Botón para que el cliente confirme su correo (un clic; ver functions/api/confirmar.js).
const botonConfirmar = (url, en) => `<p style="margin:20px 0"><a href="${esc(url)}" style="background:#f5a524;color:#0b1220;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px;display:inline-block">${en ? 'Confirm my email' : 'Confirmar mi correo'}</a></p>`;

// POST /api/cotizacion  { lang, servicios:[{leyenda_es, leyenda_en, detalle}], contacto:{nombre, empresa, correo, whatsapp} }
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'json' }, 400); }
  const c = b.contacto || {};
  const servicios = Array.isArray(b.servicios) ? b.servicios.slice(0, 20) : [];
  // El contacto principal es el WhatsApp; el correo es opcional (si viene, debe ser válido).
  const tieneCorreo = String(c.correo || '').trim() !== '';
  if (!servicios.length || !c.nombre || !c.whatsapp || (tieneCorreo && !isEmail(c.correo))) return json({ error: 'datos' }, 400);
  // WhatsApp verificado = el número de la credencial del SMS (Firebase) es el mismo que mandó el formulario.
  const verificado = (await telefonoVerificado(b.verificacion)) === String(c.whatsapp).replace(/[^\d+]/g, '');
  const en = b.lang === 'en';
  const f = folio('COT');
  const lista = servicios.map((s, i) => `<li><b>${esc(en ? s.leyenda_en : s.leyenda_es)}</b>${s.detalle ? `<br><span style="color:#555;white-space:pre-line">${esc(s.detalle)}</span>` : ''}</li>`).join('');

  const confirmar = tieneCorreo ? await enlaceConfirmarCorreo(env, new URL(request.url).origin, { folio: f, correo: c.correo, lang: en ? 'en' : 'es' }) : '';
  const estadoWhatsapp = verificado ? 'WhatsApp ✅ verificado por SMS' : 'WhatsApp ⚠ sin verificar (el SMS no estuvo disponible)';
  const estadoCorreo = tieneCorreo ? 'Correo ⏳ sin confirmar: te llegará «✅ Correo confirmado» cuando el cliente dé clic en su correo.' : 'Sin correo: el cliente prefirió WhatsApp.';

  // 1) Aviso interno a Roelca
  await sendMail(env, {
    to: (env.MAIL_COTIZACIONES || 'cotizaciones@roelca.com').split(','),
    replyTo: tieneCorreo ? c.correo : undefined,
    subject: `Nueva cotización ${f} · ${c.empresa || c.nombre} · ${servicios.length} servicio(s)${verificado ? ' · WhatsApp ✅' : ''}`,
    html: `<h2>Cotización ${f}</h2><p><b>${esc(c.nombre)}</b> ${c.empresa ? '· ' + esc(c.empresa) : ''}<br>WhatsApp: ${waLink(c.whatsapp)} · ${verificado ? '✅ verificado' : '⚠ sin verificar'}<br>Correo: ${tieneCorreo ? esc(c.correo) : '—'}<br>Idioma: ${en ? 'inglés' : 'español'}</p><ol>${lista}</ol><p style="color:#555">${estadoWhatsapp}. El cliente también abrió WhatsApp para mandar esta cotización con el folio al +52 867 196 4690.<br>${estadoCorreo}</p>`,
  });
  // 2) Copia al cliente, solo si dejó correo.
  //    Sale desde el buzón de cotizaciones (mismo remitente y respuesta): Outlook marca un Reply-To distinto.
  if (tieneCorreo) await sendMail(env, {
    to: c.correo,
    from: `Roelca Cotizaciones <${primerCorreo(env.MAIL_COTIZACIONES, 'cotizaciones@roelca.com')}>`,
    subject: en ? `Your quote request ${f} · Roelca` : `Tu solicitud de cotización ${f} · Roelca`,
    html: plantillaCliente(en
      ? `<p>Hi ${esc(c.nombre)},</p><p>We received your quote request <b>${f}</b>:</p><ol>${lista}</ol>${botonConfirmar(confirmar, true)}<p>A Roelca agent will send you the price shortly. You can reply to this email or message us on WhatsApp at +52 867 196 4690.</p><p>Thank you,<br>Roelca team</p>`
      : `<p>Hola ${esc(c.nombre)}:</p><p>Recibimos tu solicitud de cotización <b>${f}</b>:</p><ol>${lista}</ol>${botonConfirmar(confirmar, false)}<p>Un ejecutivo de Roelca te enviará el precio en breve. Puedes responder a este correo o escribirnos por WhatsApp al +52 867 196 4690.</p><p>Gracias,<br>Equipo Roelca</p>`, en),
  });
  // 3) Fase 2: registrar en RoelcApp (si ya existe el webhook)
  if (env.ROELCAPP_WEBHOOK) {
    await fetch(env.ROELCAPP_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Roelca-Key': env.ROELCAPP_KEY || '' }, body: JSON.stringify({ tipo: 'cotizacion', folio: f, ...b }) }).catch(() => {});
  }
  return json({ folio: f, verificado });
}
