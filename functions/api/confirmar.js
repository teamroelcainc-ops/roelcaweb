import { esc, sendMail, firmaConfirmarValida } from './_lib.js';

// Confirmación de correo de una cotización (botón «Confirmar mi correo» del correo al cliente).
// GET  /api/confirmar?f&e&l&s → página que confirma sola en cuanto la abre una persona: un script manda el
//      formulario (POST). Los revisores de enlaces de Outlook y antivirus abren el enlace sin ejecutar scripts,
//      así que eso no cuenta como confirmación. Sin scripts, queda el botón «Confirmar».
// POST /api/confirmar (formulario) → valida la firma y avisa a Roelca «✅ Correo confirmado · folio».

const WHATSAPP_ROELCA = '528671964690';

const TEXTO = {
  es: {
    titulo: 'Confirmando tu correo…', boton: 'Confirmar', listo: '¡Listo! Tu correo quedó confirmado.',
    detalle: (f) => `Un ejecutivo de Roelca te enviará el precio de tu cotización ${f}.`,
    invalido: 'Este enlace no es válido o está incompleto. Escríbenos por WhatsApp y te ayudamos.',
    whatsapp: 'Escríbenos por WhatsApp', volver: 'Ir a roelca.com', mensaje: (f) => `Hola Roelca, mi folio es ${f}`,
  },
  en: {
    titulo: 'Confirming your email…', boton: 'Confirm', listo: 'Done! Your email is confirmed.',
    detalle: (f) => `A Roelca agent will send you the price for your quote ${f}.`,
    invalido: 'This link is not valid or is incomplete. Message us on WhatsApp and we will help you.',
    whatsapp: 'Message us on WhatsApp', volver: 'Go to roelca.com', mensaje: (f) => `Hi Roelca, my quote number is ${f}`,
  },
};

const pagina = (lang, cuerpo) => new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Roelca</title></head>
<body style="margin:0;background:#0b1220;font-family:Arial,Helvetica,sans-serif;color:#0b1220">
<main style="max-width:480px;margin:48px auto;padding:0 20px"><div style="background:#fff;border-radius:16px;padding:28px;text-align:center">
<div style="font-weight:bold;letter-spacing:1px;color:#f5a524;margin-bottom:12px">ROELCA</div>${cuerpo}</div></main></body></html>`, {
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
});

const boton = (href, texto, principal) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:6px;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold;${principal ? 'background:#f5a524;color:#0b1220' : 'border:1px solid #cbd2df;color:#0b1220'}">${esc(texto)}</a>`;

const leer = (params) => {
  const lang = params.get('l') === 'en' ? 'en' : 'es';
  return { folio: String(params.get('f') || '').slice(0, 40), correo: String(params.get('e') || '').slice(0, 160), firma: String(params.get('s') || ''), lang };
};

export async function onRequestGet({ request, env }) {
  const d = leer(new URL(request.url).searchParams);
  const t = TEXTO[d.lang];
  if (!(await firmaConfirmarValida(env, d))) return pagina(d.lang, `<p>${t.invalido}</p>${boton(`https://wa.me/${WHATSAPP_ROELCA}`, t.whatsapp, true)}`);
  return pagina(d.lang, `<h1 style="font-size:22px;margin:0 0 8px">${t.titulo}</h1><p style="color:#41506b">${esc(d.correo)} · ${esc(d.folio)}</p>
<form id="confirmar" method="post" action="/api/confirmar"><input type="hidden" name="f" value="${esc(d.folio)}"><input type="hidden" name="e" value="${esc(d.correo)}"><input type="hidden" name="l" value="${d.lang}"><input type="hidden" name="s" value="${esc(d.firma)}">
<button type="submit" style="margin-top:12px;padding:14px 28px;border:0;border-radius:10px;background:#f5a524;color:#0b1220;font-weight:bold;font-size:16px;cursor:pointer">${t.boton}</button></form>
<script>setTimeout(function(){if(!navigator.webdriver)document.getElementById('confirmar').submit()},500)</script>`);
}

export async function onRequestPost({ request, env }) {
  let params;
  try { params = new URLSearchParams(await request.text()); } catch { params = new URLSearchParams(); }
  const d = leer(params);
  const t = TEXTO[d.lang];
  if (!(await firmaConfirmarValida(env, d))) return pagina(d.lang, `<p>${t.invalido}</p>${boton(`https://wa.me/${WHATSAPP_ROELCA}`, t.whatsapp, true)}`);
  await sendMail(env, {
    to: (env.MAIL_COTIZACIONES || 'cotizaciones@roelca.com').split(','),
    replyTo: d.correo,
    subject: `✅ Correo confirmado · ${d.folio}`,
    html: `<p>El cliente confirmó su correo <b>${esc(d.correo)}</b> para la cotización <b>${esc(d.folio)}</b>.</p>`,
  }).catch(() => {}); // si el aviso falla, al cliente igual se le muestra la confirmación
  const wa = `https://wa.me/${WHATSAPP_ROELCA}?text=${encodeURIComponent(t.mensaje(d.folio))}`;
  return pagina(d.lang, `<h1 style="font-size:22px;margin:0 0 8px">${t.listo}</h1><p style="color:#41506b">${esc(t.detalle(d.folio))}</p>${boton(wa, t.whatsapp, true)}${boton('https://www.roelca.com', t.volver, false)}`);
}
