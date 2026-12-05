// Revisa la credencial (ID token) que Firebase entrega al confirmar el código por SMS en el cotizador.
// Sin dependencias: valida la firma RS256 con las llaves públicas de Google y los datos del token.
// Devuelve el teléfono verificado (E.164) o '' si el token no es válido.

const PROYECTO = 'roelcaapp';
const URL_LLAVES = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let cache = { llaves: null, vence: 0 };

const base64url = (texto) => Uint8Array.from(atob(texto.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(texto.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const json = (parte) => JSON.parse(new TextDecoder().decode(base64url(parte)));

const llavesDeGoogle = async () => {
  if (cache.llaves && Date.now() < cache.vence) return cache.llaves;
  const r = await fetch(URL_LLAVES);
  if (!r.ok) throw new Error('llaves ' + r.status);
  const { keys } = await r.json();
  const edad = Number((r.headers.get('cache-control') || '').match(/max-age=(\d+)/)?.[1] || 3600);
  cache = { llaves: keys, vence: Date.now() + edad * 1000 };
  return keys;
};

export async function telefonoVerificado(idToken) {
  try {
    const partes = String(idToken || '').split('.');
    if (partes.length !== 3) return '';
    const [h, p, firma] = partes;
    const cabecera = json(h);
    const datos = json(p);
    const ahora = Math.floor(Date.now() / 1000);
    if (cabecera.alg !== 'RS256' || datos.aud !== PROYECTO || datos.iss !== `https://securetoken.google.com/${PROYECTO}`) return '';
    if (!(datos.exp > ahora) || !(datos.iat <= ahora + 300) || !datos.sub) return '';
    const jwk = (await llavesDeGoogle()).find((k) => k.kid === cabecera.kid);
    if (!jwk) return '';
    const llave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const valida = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', llave, base64url(firma), new TextEncoder().encode(`${h}.${p}`));
    return valida ? String(datos.phone_number || '') : '';
  } catch {
    return '';
  }
}
