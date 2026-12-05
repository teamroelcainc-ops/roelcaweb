# roelca.com — Página web de Roelca

Sitio público y bilingüe (español / inglés) de Roelca: cotizador de varios servicios, bolsa de trabajo, ubicaciones con tráfico, asistente con personaje por temporada, buzón, constancias y avisos de privacidad. El botón «Iniciar sesión» lleva a la aplicación (RoelcApp).

Es una página estática hecha con React + TypeScript (Vite). Se publica en **Cloudflare Workers** con `wrangler.jsonc`: Cloudflare entrega `dist/` tal cual, y un servidor mínimo (`worker/index.js`) atiende solo `/api/*`.

```
src/                  la página (app, features, shared)
public/               se copia tal cual a dist/: _redirects, _headers, robots.txt, sitemap.xml, 404.html
e2e/                  pruebas de punta a punta (Playwright)
scripts/prerender.mjs escribe el contenido en dist/index.html al compilar (para buscadores)
worker/index.js       reparte /api/* a las funciones de functions/api/
functions/api/
  cotizacion.js       POST: manda la cotización a Roelca y la confirmación al cliente
  empleo.js           POST: manda la solicitud de empleo con el currículum a RH
  datos.js            GET: clima de Nuevo Laredo, tipo de cambio DOF y tiempos de espera de carga
  constancia.js       POST: solicitud de constancia laboral o comercial → RH / administración
  buzon.js            POST: queja, sugerencia o felicitación → Gerencia
  valoracion.js       POST: estrellas y comentario de un embarque → Gerencia (con enlaces Aprobar / No publicar)
  aprobar.js          GET: enlace del correo de Gerencia para publicar o descartar un comentario
  resenas.js          GET: comentarios aprobados que se muestran en "Opiniones"
  _lib.js             utilidades (correo, folios, firmas)
wrangler.jsonc        configuración de Cloudflare
code-notes.md         decisiones y estado del proyecto
```

## 1. Trabajar en el sitio

```
npm install          una sola vez
npm run dev          abre el sitio en http://localhost:5173
npm run check        tipos, lint, formato, pruebas y compilación
npm run build        deja el sitio listo para publicar en dist/
npm run format       acomoda el formato del código (Prettier)
npm run e2e          un navegador recorre el sitio compilado (antes, una sola vez: npx playwright install chromium)
npm run worker:dev   el sitio compilado con su servidor /api, como en Cloudflare (http://localhost:8787)
```

En `npm run dev` no corre el servidor `/api`: los formularios muestran su mensaje de «no se pudo enviar» y no aparecen clima, tipo de cambio ni opiniones. Es lo esperado. Para probarlos en tu equipo: `npm run worker:dev`, con las variables de la sección 3 en un archivo `.dev.vars` (no se sube al repositorio).

## 2. Correo (Resend)

1. Crear cuenta en https://resend.com con teamroelcainc@gmail.com.
2. _Domains → Add domain → roelca.com_. Resend muestra los registros DNS (SPF, DKIM y MX de envío): se agregan en el paso 4.
3. _API Keys → Create_: guardar la llave para la sección 3.

## 3. Cloudflare Workers

1. En Cloudflare: _Workers & Pages → Create → Import a repository_ y elegir `roelcaweb`.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Variable de compilación `NODE_VERSION` = `22`.
3. _Settings → Variables and Secrets_ (las llaves, como «Secret»):

| Variable                           | Valor                                                                                                                 |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`                   | la llave de Resend                                                                                                    |
| `MAIL_FROM`                        | `Roelca <cotizaciones@roelca.com>`                                                                                    |
| `MAIL_COTIZACIONES`                | correos que reciben cotizaciones, separados por coma                                                                  |
| `MAIL_RH`                          | correos que reciben solicitudes de empleo y de constancias laborales                                                  |
| `MAIL_ADMIN`                       | correos que reciben solicitudes de constancias comerciales (si falta, se usa `MAIL_RH`)                               |
| `MAIL_GERENCIA`                    | correos que reciben el buzón y las valoraciones                                                                       |
| `CONFIRM_KEY`                      | opcional: llave para firmar los enlaces «Confirmar mi correo» de las cotizaciones (si falta, se usa `RESEND_API_KEY`) |
| `APPROVE_KEY`                      | texto secreto largo para firmar los enlaces de Aprobar / No publicar                                                  |
| `RATE_KEY`                         | opcional: si se define, el enlace de valoración debe traer `t` firmado (lo genera RoelcApp)                           |
| `BANXICO_TOKEN`                    | token gratuito de https://www.banxico.org.mx/SieAPIRest/ (tipo de cambio DOF, serie SF60653)                          |
| `ROELCAPP_WEBHOOK`, `ROELCAPP_KEY` | opcional, Fase 2: para registrar cotizaciones en RoelcApp                                                             |

4. Opiniones (opcional): crear un espacio **KV** llamado `roelca-resenas`, pegar su id en `wrangler.jsonc` (ahí está la línea, comentada) y volver a publicar. Sin esto el sitio funciona igual; solo no aparece la sección «Opiniones».
5. Probar con la dirección `*.workers.dev` que da Cloudflare antes de cambiar el dominio: una cotización, el buzón, una constancia, una solicitud de empleo y las ligas viejas (`/historia`, `/servicios`, `/contacto`).

También se puede publicar desde el equipo con `npm run deploy` (pide iniciar sesión en Cloudflare la primera vez).

## 4. Dominio (GoDaddy → Cloudflare)

Para usar `roelca.com` (sin www) en Cloudflare, el DNS del dominio debe administrarlo Cloudflare. El dominio sigue registrado en GoDaddy; solo cambian los _nameservers_.

> **Antes de cambiar nada, revisar el correo.** Si usan correo `@roelca.com` (GoDaddy, Microsoft 365 o Google), anotar en GoDaddy todos los registros DNS actuales: **MX**, **TXT** (SPF), **CNAME** (autodiscover, etc.). Si no se copian, el correo deja de funcionar.

1. Respaldar el WordPress actual (archivos y base de datos) desde el panel del hosting.
2. En Cloudflare: _Add a site → roelca.com → plan Free_. Cloudflare importa los registros; comparar contra los anotados de GoDaddy y completar los que falten (sobre todo MX).
3. Agregar los registros que dio Resend (DKIM y los del subdominio de envío). Van en nombres propios (por ejemplo `send.roelca.com` y `resend._domainkey`), así que no se mezclan con el SPF del correo actual; copiarlos tal cual los muestra Resend.
4. En GoDaddy: _Mis dominios → roelca.com → DNS → Nameservers → Cambiar → Personalizados_ y poner los dos que indique Cloudflare. El cambio tarda de minutos a 24 horas.
5. En el Worker `roelcaweb`: _Settings → Domains & Routes → Add → Custom domain_ → agregar `roelca.com` y `www.roelca.com`.
6. Dar de alta el sitio en Google Search Console y enviar `sitemap.xml`.

## 5. Ajustes del día a día

- **Vacantes:** `src/features/jobs/vacancies.ts`. Si el puesto empieza con «Operador», el formulario pide los documentos de operador.
- **Iniciar sesión → RoelcApp:** `APP_SIGN_IN_URL` en `src/shared/constants/site.ts` (hoy `https://app.roelca.com/?entrar=1`). El `?entrar=1` es necesario: sin él, la app regresa a la web a quien llega sin sesión.
- **WhatsApp:** `WHATSAPP_NUMBER` en `src/shared/constants/site.ts`.
- **Preguntas frecuentes:** `src/features/faq/faqContent.ts`. **Lo que sabe el asistente:** `src/features/assistant/knowledgeBase.ts`.
- **Días festivos del asistente:** `src/features/assistant/holidays.ts` (lista hasta diciembre de 2027).
- **Personaje por temporada:** del 20 de noviembre al 6 de enero sale el navideño (`src/features/assistant/utils/season.ts`).
- **Avisos de privacidad:** `src/features/privacy/privacyContent.ts`.
- **Ligas del sitio anterior:** `public/_redirects`.
- «Regístrate» y «Mi embarque» abren WhatsApp con el mensaje listo mientras RoelcApp no tenga el portal y el alta en línea.

## 6. Pendientes

- [ ] Lista de claves UN que maneja Roelca (pregunta frecuente y asistente).
- [ ] Dirección de ROELCA INC en Laredo, TX (aviso en inglés).
- [ ] Revisión legal de los dos avisos de privacidad (plazos de respuesta y fecha).
- [ ] Ficha de Google Business Profile para el enlace "Ver en Google Maps".
- [ ] Verificar en `datos.js` los nombres de cruce del XML de CBP (World Trade Bridge y Colombia Solidarity).
- [ ] Protección contra bots en los formularios (Cloudflare Turnstile).
- [ ] Fase 2: portal, cuenta espejo, alta y referencias conectados a RoelcApp (ver el resumen técnico).
