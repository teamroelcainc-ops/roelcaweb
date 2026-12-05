// Utilidades compartidas por las funciones /api (Cloudflare Pages Functions)
export const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra } });

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const folio = (prefix) => {
  const d = new Date(Date.now() - 6 * 3600e3); // hora de Nuevo Laredo (UTC-6)
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
  return `${prefix}-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

// Envía un correo con Resend (https://resend.com). Requiere RESEND_API_KEY y el dominio roelca.com verificado.
// `from` opcional: para correos al cliente se manda desde el mismo buzón al que puede responder
// (Outlook/Hotmail marcan como sospechoso un Reply-To distinto del remitente). Siempre va versión en texto.
export async function sendMail(env, { to, subject, html, replyTo, attachments, from }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: from || env.MAIL_FROM || 'Roelca <cotizaciones@roelca.com>', to: [].concat(to), subject, html, text: textoPlano(html), reply_to: replyTo, attachments }),
  });
  if (!r.ok) throw new Error('mail ' + r.status + ' ' + (await r.text()));
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || ''));

// Firma HMAC-SHA256 (hex) para enlaces de aprobación y de valoración
export async function sign(key, msg) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const b = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)));
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

// Versión en texto del HTML (los filtros de spam desconfían de correos solo HTML).
export const textoPlano = (html) => String(html || '')
  .replace(/<li>/gi, '\n- ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|h\d|div|ol|ul|tr)>/gi, '\n')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

// Primer correo de una lista "a@x.com,b@x.com".
export const primerCorreo = (lista, porDefecto) => String(lista || porDefecto).split(',')[0].trim();

// Plantilla de correos al cliente: documento completo, marca y pie con datos de la empresa.
export const plantillaCliente = (cuerpo, en) => `<!doctype html><html lang="${en ? 'en' : 'es'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#0b1220">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#0b1220;color:#fff;border-radius:14px 14px 0 0;padding:18px 24px;font-size:20px;font-weight:bold;letter-spacing:.5px">ROELCA</div>
<div style="background:#fff;border-radius:0 0 14px 14px;padding:24px;font-size:15px;line-height:1.55">${cuerpo}</div>
<p style="font-size:12px;color:#6f7e9c;line-height:1.5;margin:16px 4px 0">${en
  ? 'You are receiving this email because you requested a quote at roelca.com.'
  : 'Recibes este correo porque solicitaste una cotización en roelca.com.'}<br>Roelcainc, S.A. de C.V. · Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290 · www.roelca.com</p>
</div></body></html>`;

// ── Confirmación de correo con un clic (cotizaciones) ─────────────────────────
// La firma evita que alguien confirme un folio ajeno. Llave: CONFIRM_KEY (opcional) o, si no existe,
// la propia RESEND_API_KEY, que ya es secreta. Sin guardar nada: el folio y el correo viajan en el enlace.
const llaveConfirmar = (env) => env.CONFIRM_KEY || env.RESEND_API_KEY || '';

export async function enlaceConfirmarCorreo(env, origen, { folio: f, correo, lang }) {
  const s = await sign(llaveConfirmar(env), `${f}|${String(correo).toLowerCase()}`);
  const q = new URLSearchParams({ f, e: correo, l: lang, s });
  return `${origen}/api/confirmar?${q}`;
}

export async function firmaConfirmarValida(env, { folio: f, correo, firma }) {
  if (!llaveConfirmar(env) || !f || !correo || !firma) return false;
  return firma === (await sign(llaveConfirmar(env), `${f}|${String(correo).toLowerCase()}`));
}

