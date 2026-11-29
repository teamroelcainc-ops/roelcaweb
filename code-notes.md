# code-notes — sitio nuevo de Roelca (React + TypeScript)

## Mapa del proyecto

- **Qué es:** la página pública de roelca.com rehecha en React + TypeScript, siguiendo `react-ts-proyecto-nuevo`.
- **Stack:** Vite, React 19, TypeScript estricto, React Hook Form + Zod (formularios y validación), Vitest, ESLint (typescript-eslint strict, react-hooks, jsx-a11y). CSS en archivo hermano + variables globales (`src/app/global.css`). Sin router: es una sola página con secciones.
- **Estructura:** `src/app` (arranque y estilos globales), `src/features/<dominio>` (una por sección), `src/shared` (lo que usan dos o más features).
- **Servidor:** `functions/api/` (correo, clima, tipo de cambio, reseñas), repartidas por `worker/index.js`. Conservan su forma de funciones de Pages (`onRequestGet/Post`); no se tocan.
- **Código en inglés, textos en español e inglés** (`shared/i18n`).

## Estado (migración terminada el 2026-11-29)

- La página anterior (`public/index.html`, `simulador/`, `build.py`) se retiró del repositorio; queda en el historial de Git. `public/` es ahora la carpeta estática normal de Vite.
- **Publicación:** Cloudflare Workers con `wrangler.jsonc` (igual que RoelcApp): `dist/` como archivos estáticos y `worker/index.js` solo para `/api/*`. Probado en local con `npm run worker:dev`: redirecciones, cabeceras, 404 y rutas de `/api`.
- **Hecho:** base del proyecto (configuración, estilos globales, idioma) · encabezado con cambio de idioma, menú y «Iniciar sesión» · pie de página · inicio (portada con el ejemplo de seguimiento) · nosotros · servicios · seguridad · soluciones.
- **Cotizador, por partes:** (1) reglas y textos, sin pantalla — HECHO: `features/quote/utils` (secuencia de preguntas, renglón del servicio, código postal → estado). (2) formulario para armar un servicio y lista de servicios — HECHO. (3) datos de contacto y envío a `/api/cotizacion`: validación, solicitud y mensaje de WhatsApp — HECHO; pantalla (formulario de contacto y resultado) — HECHO. El cotizador está completo.
- **Datos en vivo (`/api/datos`):** `shared/liveData` los pide una vez; el encabezado ya muestra clima y tipo de cambio. La espera en puentes y la alerta de clima las usará el asistente.
- **Bolsa de trabajo:** reglas (vacantes, validación de la solicitud, envío a `/api/empleo`) y pantalla — HECHO. Solo se muestra al llegar por `#empleo`, como en la página actual. El formulario abre el aviso de privacidad. Las vacantes se editan en `features/jobs/vacancies.ts`.
- **Opciones de formulario:** `shared/components/RadioPills` (fondo claro, con React Hook Form) y `PillGroup` (fondo oscuro, controlado). Buzón y Constancias usan el primero.
- **Ventanas:** `shared/components/Dialog` (ventana nativa) y `shared/dialogs` (quien quiere abrir una ventana la pide por nombre; App pinta la que toca). **Aviso de privacidad** — HECHO: dos textos distintos (México en español, EE. UU. en inglés), copiados tal cual con su nota de «borrador».
- **Buzón:** reglas (validación, envío a `/api/buzon`) y pantalla — HECHO. Es una ventana con formulario que se abre desde el pie; en la página actual era una conversación con el asistente.
- **Constancias:** reglas (validación, envío a `/api/constancia`) y pantalla — HECHO. Ventana con formulario desde el pie (en la página actual era una conversación con el asistente). Nunca confirma la relación: solo avisa a RH o a Administración.
- **Opiniones:** las aprobadas por Gerencia (`/api/resenas`) — HECHO. La sección no aparece si no hay ninguna. La valoración de embarques y el panel de Gerencia son del Portal (apagado en la página publicada): no se migran hasta que el Portal exista.
- **Preguntas frecuentes:** HECHO, con los textos de la página actual. La respuesta de constancias ahora dice «al pie de la página» (antes: «a nuestro asistente»).
- **Asistente, por partes:** (1) lo que sabe y cómo responde (`features/assistant/knowledgeBase.ts`, `findReply`) — HECHO. Buzón y constancias ya no son conversaciones: el asistente abre su ventana. (2) datos curiosos, avisos de días festivos, datos de ahora (puentes, clima) y temporada del personaje — HECHO. (3) pantalla (botón flotante con el personaje, globo con el dato del momento, chat) — HECHO. También se abre desde la tarjeta «Asistente» de Soluciones. La conversación se conserva al cerrar y volver a abrir; se pierde al recargar la página.
- **Contacto:** sección con WhatsApp, oficina y las tres ubicaciones — HECHO. Buzón y constancias (ventanas con formulario) — FALTA.
- **Tarjetas de Servicio → cotizador:** HECHO. La tarjeta deja el pedido en `shared/quoteStart` y el cotizador abre con ese servicio (reinicia lo que estuviera a medio armar; los servicios ya agregados se conservan).
- **Enlaces directos a una sección (`/#contacto`):** `shared/hooks/useScrollToAddressSection` baja hasta la sección al cargar. Sin esto la página se quedaba arriba, porque el navegador busca la sección antes de que React la pinte.
- **Redirecciones del sitio viejo:** HECHO. `static/_redirects` (las mismas ligas de WordPress que la página actual), `_headers`, `robots.txt` y `sitemap.xml` se copian a `dist/`. Los archivos de `dist/assets` llevan su huella en el nombre, así que se guardan un año en el navegador.
- **Contenido escrito al compilar:** HECHO. `npm run build` pinta la página una vez (`src/entry-prerender.tsx` + `scripts/prerender.mjs`) y la escribe en `dist/index.html`, para que buscadores y vistas previas la lean sin ejecutar JavaScript. Va en español y sin fecha, idioma guardado, datos en vivo ni asistente (`shared/utils/environment.ts`).
- **Formato:** Prettier — HECHO (`npm run format`; `npm run check` falla si algo quedó sin formatear). Líneas de hasta 140 caracteres, comillas simples.
- **CI:** HECHO. `.github/workflows/ci.yml` corre `npm run check` en cada push y pull request. No publica nada.
- **Antes de cada commit:** HECHO. Husky + lint-staged pasan ESLint y Prettier solo a los archivos que van en el commit (`.husky/pre-commit`). Se activa solo al correr `npm install` en una carpeta con Git.
- **Pruebas de componentes:** Testing Library + jsdom — HECHO: cotizador (armar, validar, enviar, respaldo por WhatsApp), asistente, encabezado (idioma, «Iniciar sesión», datos en vivo), buzón, constancias y solicitud de empleo. Son los `.test.tsx`; empiezan con `// @vitest-environment jsdom`. Ayudas en `src/test/`.
- **Errores de formulario:** `shared/forms/useFieldErrors` — el mensaje de cada campo, en el idioma de la página y ligado a su campo. Lo usan los cuatro formularios (cotizador, empleo, buzón, constancias); cada uno solo pone el texto de sus claves.
- **Pruebas de punta a punta:** Playwright — HECHO (`npm run e2e`, carpeta `e2e/`). Un navegador recorre el sitio compilado en escritorio y celular: cotización hasta el folio, respaldo por WhatsApp, enlaces directos, liga vieja del aviso de privacidad, idioma, asistente → buzón y contenido sin JavaScript. `/api/*` se contesta dentro de la prueba (`e2e/server.ts`): no se manda ningún correo. La primera vez en cada equipo: `npx playwright install chromium`.
- **Falta (herramientas del documento):** Sentry (necesita una cuenta de Roelca y su llave).

## Decisiones

- 2026-11-29 · Rutas que no existen: `404-page` (`public/404.html`) y no `single-page-application`. El sitio es una sola página; contestar 200 a cualquier dirección confunde a los buscadores.
- 2026-11-29 · PENDIENTE DE APROBACIÓN (pidió Omaf): que el sitio lea y escriba en la base de Firebase de RoelcApp. Necesita reglas de seguridad nuevas (su autorización), decidir qué datos y la dependencia `firebase`. Plan dado en el chat.

- 2026-11-29 · `@playwright/test` va con versión exacta (1.63.0): cada versión usa su propio navegador, y subirla obliga a volver a correr `npx playwright install`.

- 2026-11-29 · En el navegador la página se vuelve a pintar completa (`createRoot`), no se «hidrata» sobre el HTML escrito al compilar. Motivo: fecha, idioma guardado y la sección de la dirección cambian con cada visitante y no coincidirían con lo escrito. El contenido es el mismo, así que no se nota.
- 2026-11-29 · El proyecto vive en la RAÍZ del repositorio (pedido de Omaf; al inicio estuvo en `sitio/`). Como `public/` es hoy la página publicada, Vite no la usa: lo que se copia tal cual a `dist/` vive en `static/` (`publicDir: 'static'`) y las imágenes se importan desde `src/`. Al terminar la migración se decide si `public/` vuelve a ser la carpeta estática normal.
- 2026-11-29 · ESLint 9 y no 10: `eslint-plugin-jsx-a11y` aún no admite la 10.
- 2026-11-29 · Idioma: se conserva la clave `rl-lang` de localStorage de la página actual.

## Pendiente de decidir o instalar (aprobado en general, se agrega cuando se use)

- HTML generado al compilar (para Google): antes de publicar. Sin eso, el sitio llega vacío al navegador.
- Prettier, Husky / lint-staged, CI, Testing Library, Playwright, Sentry: entregas de herramientas, aparte.
- 2026-11-29 · `global.css` se importa ANTES que `App` en `main.tsx`: los estilos de un componente deben poder ajustar una clase global (`.button`) sin subir la especificidad.
- 2026-11-29 · «Regístrate» abre WhatsApp (como en la página publicada) hasta que RoelcApp tenga el alta en línea.
- 2026-11-29 · Cotizador: los valores internos son identificadores en inglés (`crossing`, `dryVan`); el texto en español que llega por correo a Roelca se arma en `serviceLegend.ts` y es idéntico al de la página actual (hay pruebas con los renglones exactos).
- 2026-11-29 · Código postal: se usan solo los primeros 5 dígitos, para aceptar un ZIP con extensión (78041-1234). La página actual lo limitaba a 5 caracteres.
- 2026-11-29 · WhatsApp de contacto: se piden al menos 10 dígitos. La página actual solo exigía que no estuviera vacío.
- 2026-11-29 · Los mensajes de error de Zod son claves (`emailInvalid`); cada formulario las traduce al idioma activo.
- 2026-11-29 · Asistente: «cotizar / precio» se busca antes que «puente / cruce». En la página actual la pregunta sugerida «¿Cuánto cuesta un cruce?» contestaba por qué puentes se cruza.
- 2026-11-29 · ⚠ Mantenimiento anual: `features/assistant/holidays.ts` tiene los días festivos bancarios hasta diciembre de 2027. Hay que agregar 2028 antes de que termine 2027.
