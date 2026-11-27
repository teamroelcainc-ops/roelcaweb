import { json, esc, folio, sendMail, isEmail } from './_lib.js';

const MAX = 6 * 1024 * 1024; // por archivo
const OK = /\.(pdf|jpe?g|png|webp|heic)$/i;
const toB64 = (bytes) => { let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin); };

// POST /api/buzon  (multipart/form-data)
// Campos: folio, tipo (queja|sugerencia|felicitacion), mensaje, contacto, lang
// Queja además: nombre, empresa, telefono, correo, referencia, fecha, caja, servicio, evidencia (hasta 5 archivos)
export async function onRequestPost({ request, env }) {
  let fd;
  try { fd = await request.formData(); } catch { return json({ error: 'form' }, 400); }
  const g = (k) => String(fd.get(k) || '').slice(0, 3000).trim();
  const tipo = ['queja', 'sugerencia', 'felicitacion'].includes(g('tipo')) ? g('tipo') : 'sugerencia';
  if (!g('mensaje')) return json({ error: 'datos' }, 400);
  if (tipo === 'queja' && (!g('nombre') || !g('telefono'))) return json({ error: 'datos' }, 400);
  const f = /^BZ-\d{4}$/.test(g('folio')) ? g('folio') : folio('BZ');
  const attachments = [];
  for (const file of fd.getAll('evidencia').slice(0, 5)) {
    if (!file || typeof file !== 'object' || !file.size) continue;
    if (file.size > MAX || !OK.test(file.name)) return json({ error: 'archivo' }, 400);
    attachments.push({ filename: file.name, content: toB64(new Uint8Array(await file.arrayBuffer())) });
  }
  const label = { queja: 'Queja', sugerencia: 'Sugerencia', felicitacion: 'Felicitación' }[tipo];
  const row = (k, v) => (v ? `<b>${k}:</b> ${esc(v)}<br>` : '');
  const datos = tipo === 'queja'
    ? `<h3>Contacto</h3><p>${row('Nombre', g('nombre'))}${row('Empresa / cliente', g('empresa'))}${row('Teléfono / WhatsApp', g('telefono'))}${row('Correo', g('correo'))}</p>
<h3>Operación</h3><p>${row('Referencia', g('referencia'))}${row('Fecha del servicio', g('fecha'))}${row('Caja / remolque', g('caja'))}${row('Servicio', g('servicio'))}${!g('referencia') && !g('caja') ? 'Sin referencia ni caja.' : ''}</p>`
    : `<p>${row('Contacto', g('contacto') || 'Anónimo')}</p>`;
  const reply = g('correo') || g('contacto');
  await sendMail(env, {
    to: (env.MAIL_GERENCIA || 'gerencia@roelca.com').split(','),
    replyTo: isEmail(reply) ? reply : undefined,
    subject: `${tipo === 'queja' ? '⚠ ' : ''}Buzón · ${label} ${f}${g('referencia') ? ' · ' + g('referencia') : ''}${g('empresa') ? ' · ' + g('empresa') : ''}`,
    html: `<h2>${label} · ${f}</h2><p style="white-space:pre-wrap">${esc(g('mensaje'))}</p>${datos}<p>${row('Idioma', g('lang'))}${attachments.length ? attachments.length + ' archivo(s) adjunto(s).' : ''}</p>${tipo === 'queja' ? '<p>Al cliente se le dijo que Gerencia lo contactará para dar seguimiento.</p>' : ''}`,
    attachments,
  });
  return json({ folio: f });
}
