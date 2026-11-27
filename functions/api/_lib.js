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
export async function sendMail(env, { to, subject, html, replyTo, attachments }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM || 'Roelca <cotizaciones@roelca.com>', to: [].concat(to), subject, html, reply_to: replyTo, attachments }),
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
