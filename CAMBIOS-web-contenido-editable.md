# SITIO WEB (repo roelcaweb) — Textos editables desde RoelcApp (1 de 2: la base)

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

Pedido: que el Admin cambie los apartados de la página desde la app, sin tocar código.

- Nueva ruta **`GET /api/contenido`**: trae lo que se publicó en RoelcApp → Configuración → «Página Web» (función de solo lectura `contenidoWeb`, callable como la del rastreo; necesita RoelcApp V01180 desplegada) y lo guarda **2 minutos** en Cloudflare.
- La página lo pide **una vez** al abrir. Si no llega o viene mal, cada sección se queda con su **texto de siempre**.
- Todo se pinta como texto, nunca como HTML.
- Por sí solo no cambia nada visible: «Servicio» lo usa en el zip 2 (`roelcaweb-servicio-editable.zip`).

## Archivos (reemplazan o se agregan a tu repo del sitio)

- `functions/api/contenido.js` (nuevo), `worker/index.js`
- `src/shared/siteContent/` (nuevo): `siteContentSchema.ts` (+ prueba), `siteContentService.ts`, `SiteContentContext.ts`, `SiteContentProvider.tsx`
- `src/shared/constants/site.ts`, `src/app/App.tsx`, `README.md`

## Comprobado

- Ruta corrida con caché y origen simulados: guarda 2 min; si el origen cae, responde `contenido: null` sin guardarlo.
- `tsc -b`, `eslint .`, pruebas, `vite build` y prerender.

## Commit sugerido

`Textos editables: /api/contenido trae lo publicado en RoelcApp`
