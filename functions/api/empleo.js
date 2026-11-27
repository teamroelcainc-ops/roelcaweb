import { json, esc, folio, sendMail } from './_lib.js';

const MAX = 8 * 1024 * 1024; // 8 MB
const OK = /\.(pdf|docx?|jpe?g|png)$/i;

// POST /api/empleo  (multipart/form-data: puesto, nombre, telefono, correo, ciudad, mensaje, documentos, lang, cv)
export async function onRequestPost({ request, env }) {
  let fd;
  try { fd = await request.formData(); } catch { return json({ error: 'form' }, 400); }
  const g = (k) => String(fd.get(k) || '').slice(0, 2000);
  if (!g('nombre') || !g('telefono')) return json({ error: 'datos' }, 400);
  const f = folio('RH');
  const attachments = [];
  const cv = fd.get('cv');
  if (cv && typeof cv === 'object' && cv.size) {
    if (cv.size > MAX || !OK.test(cv.name)) return json({ error: 'archivo' }, 400);
    const bytes = new Uint8Array(await cv.arrayBuffer());
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    attachments.push({ filename: cv.name, content: btoa(bin) });
  }
  await sendMail(env, {
    to: (env.MAIL_RH || 'rh@roelca.com').split(','),
    replyTo: g('correo') || undefined,
    subject: `Solicitud de empleo ${f} · ${g('puesto')} · ${g('nombre')}`,
    html: `<h2>Solicitud ${f}</h2><p><b>Puesto:</b> ${esc(g('puesto'))}<br><b>Nombre:</b> ${esc(g('nombre'))}<br><b>Teléfono / WhatsApp:</b> ${esc(g('telefono'))}<br><b>Correo:</b> ${esc(g('correo'))}<br><b>Ciudad:</b> ${esc(g('ciudad'))}<br><b>Documentos de operador:</b> ${esc(g('documentos')) || '—'}</p><p>${esc(g('mensaje'))}</p><p>${attachments.length ? 'Currículum adjunto.' : 'Sin currículum adjunto.'}</p>`,
    attachments,
  });
  return json({ folio: f });
}
