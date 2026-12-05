// El servidor del sitio en Cloudflare Workers. La página es estática (carpeta dist/); este archivo solo
// atiende /api/*: los correos de los formularios, el clima, el tipo de cambio y las opiniones. Cada ruta
// vive en functions/api/ y aquí solo se reparte la solicitud. Lo demás lo sirve Cloudflare tal cual.
import * as aprobar from '../functions/api/aprobar.js';
import * as buzon from '../functions/api/buzon.js';
import * as confirmar from '../functions/api/confirmar.js';
import * as constancia from '../functions/api/constancia.js';
import * as cotizacion from '../functions/api/cotizacion.js';
import * as datos from '../functions/api/datos.js';
import * as empleo from '../functions/api/empleo.js';
import * as resenas from '../functions/api/resenas.js';
import * as valoracion from '../functions/api/valoracion.js';

const ROUTES = {
  '/api/aprobar': aprobar,
  '/api/buzon': buzon,
  '/api/confirmar': confirmar,
  '/api/constancia': constancia,
  '/api/cotizacion': cotizacion,
  '/api/datos': datos,
  '/api/empleo': empleo,
  '/api/resenas': resenas,
  '/api/valoracion': valoracion,
};

const HANDLER_BY_METHOD = { GET: 'onRequestGet', POST: 'onRequestPost' };

const jsonError = (status, error) =>
  new Response(JSON.stringify({ error }), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    const route = ROUTES[pathname.replace(/\/$/, '')];
    if (!route) return jsonError(404, 'No existe.');

    const handler = route[HANDLER_BY_METHOD[request.method]];
    if (!handler) return jsonError(405, 'Método no permitido.');

    try {
      return await handler({ request, env, waitUntil: (promise) => ctx.waitUntil(promise) });
    } catch {
      return jsonError(500, 'Error del servidor.');
    }
  },
};
