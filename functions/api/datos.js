import { json } from './_lib.js';

// GET /api/datos -> clima de Nuevo Laredo, tipo de cambio DOF y tiempos de espera de carga. Se guarda en caché 10 minutos.
const WX = { 0: 'Despejado', 1: 'Parcialmente nublado', 2: 'Parcialmente nublado', 3: 'Nublado', 45: 'Niebla', 48: 'Niebla', 51: 'Llovizna', 53: 'Llovizna', 55: 'Llovizna', 61: 'Lluvia', 63: 'Lluvia', 65: 'Lluvia', 80: 'Lluvia', 81: 'Lluvia', 82: 'Lluvia', 95: 'Tormenta', 96: 'Tormenta', 99: 'Tormenta' };

async function clima() {
  const u = 'https://api.open-meteo.com/v1/forecast?latitude=27.4763&longitude=-99.5164&current=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max&timezone=America%2FMatamoros&forecast_days=2';
  const d = await (await fetch(u)).json();
  const out = { temp: d.current?.temperature_2m, desc: WX[d.current?.weather_code] || '' };
  const min1 = d.daily?.temperature_2m_min?.[1], lluvia = d.daily?.precipitation_probability_max?.[0], max0 = d.daily?.temperature_2m_max?.[0];
  if (min1 != null && min1 <= 5) out.alerta = { es: `mañana se espera una mínima de ${Math.round(min1)} °C en Nuevo Laredo. Si tu carga es sensible al frío, avísanos para protegerla.`, en: `a low of ${Math.round(min1)} °C (${Math.round(min1 * 9 / 5 + 32)} °F) is expected in Nuevo Laredo tomorrow. If your freight is cold-sensitive, let us know so we can protect it.` };
  else if (lluvia != null && lluvia >= 60) out.alerta = { es: `hoy hay ${lluvia}% de probabilidad de lluvia en Nuevo Laredo. Con lluvia las filas de cruce suelen avanzar más lento: programa con margen.`, en: `there is a ${lluvia}% chance of rain in Nuevo Laredo today. Crossing lines usually move slower in the rain, so plan with extra time.` };
  else if (max0 != null && max0 >= 38) out.alerta = { es: `hoy se esperan ${Math.round(max0)} °C en Nuevo Laredo. Si tu carga es sensible al calor, avísanos.`, en: `${Math.round(max0)} °C (${Math.round(max0 * 9 / 5 + 32)} °F) is expected in Nuevo Laredo today. If your freight is heat-sensitive, let us know.` };
  return out;
}

// Tipo de cambio del DOF: el MISMO que usa RoelcApp para facturar (función pública tipoCambioPublico, que
// lee su tabla tipo_cambio; la llena cada medianoche con Banxico). Si RoelcApp no responde o su bandera está
// apagada y hay BANXICO_TOKEN, se usa Banxico directo (serie SF60653 = FIX publicado en el DOF).
const URL_TC_ROELCAPP = 'https://us-central1-roelcaapp.cloudfunctions.net/tipoCambioPublico';

async function dofDeRoelcapp(env) {
  const r = await fetch(env.TC_ROELCAPP_URL || URL_TC_ROELCAPP, { headers: { Accept: 'application/json' } });
  if (!r.ok) return null;
  const d = await r.json();
  const valor = Number(String(d?.tcDof ?? '').replace(',', ''));
  return Number.isFinite(valor) && valor > 0 ? { valor, fecha: String(d.fecha ?? '') } : null;
}

async function dofDeBanxico(env) {
  if (!env.BANXICO_TOKEN) return null;
  const r = await fetch(`https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF60653/datos/oportuno?token=${env.BANXICO_TOKEN}`);
  const d = await r.json();
  const x = d?.bmx?.series?.[0]?.datos?.[0];
  return x ? { valor: Number(String(x.dato).replace(',', '')), fecha: x.fecha } : null;
}

async function dof(env) {
  try {
    const deRoelcapp = await dofDeRoelcapp(env);
    if (deRoelcapp) return deRoelcapp;
  } catch {
    // RoelcApp no respondió: se intenta con Banxico.
  }
  return dofDeBanxico(env);
}

// Tiempos de espera de CBP (archivo público XML). VERIFICAR los nombres de cruce en el XML al publicar.
async function puentes() {
  const xml = await (await fetch('https://bwt.cbp.gov/xml/bwt.xml')).text();
  const want = [['World Trade', 'Puente III'], ['Colombia', 'Puente Colombia']];
  const out = [];
  for (const block of xml.split('<port>').slice(1)) {
    if (!/<port_name>\s*Laredo/i.test(block)) continue;
    const name = (block.match(/<crossing_name>([^<]*)</) || [])[1] || '';
    const hit = want.find(([k]) => name.includes(k));
    if (!hit) continue;
    const com = (block.match(/<commercial_vehicle_lanes>[\s\S]*?<standard_lanes>[\s\S]*?<delay_minutes>(\d+)</) || [])[1];
    if (com != null) out.push({ nombre: hit[1], min: Number(com) });
  }
  return out;
}

export async function onRequestGet({ env, request, waitUntil }) {
  const cache = caches.default, key = new Request(new URL('/api/datos', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const [c, f, p] = await Promise.allSettled([clima(), dof(env), puentes()]);
  const res = json({ clima: c.value || null, dof: f.value || null, puentes: p.value || [] }, 200, { 'Cache-Control': 'public, max-age=600' });
  waitUntil(cache.put(key, res.clone()));
  return res;
}
