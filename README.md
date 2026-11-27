# roelca.com — Página web de Roelca

Sitio bilingüe (español / inglés) de Roelca con cotizador de varios servicios, bolsa de trabajo, ubicaciones con tráfico, asistente virtual con personaje por temporada y avisos de privacidad para México (Roelcainc, S.A. de C.V.) y EE.UU. (ROELCA INC).

Se publica en **Cloudflare Pages**: la carpeta `public/` es la página y `functions/api/` son las funciones que envían correos y traen datos en vivo.

```
public/
  index.html          la página completa
  assets/             logo y personaje (gorra y Navidad)
  _redirects          ligas del WordPress anterior -> secciones nuevas
  _headers            encabezados de seguridad y caché
  robots.txt, sitemap.xml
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
simulador/index.html  simulador con datos de ejemplo (fuente de la página)
build.py              genera public/index.html a partir del simulador: python3 build.py
```

## 1. Código
El código vive en `teamroelcainc-ops/roelcaweb`. Para cambiar la página se edita `simulador/index.html` y se corre `python3 build.py`, que genera `public/index.html` (quita lo de prueba, apaga los módulos de Fase 2 y conecta los formularios a `/api`).

## 2. Correo (Resend)
1. Crear cuenta en https://resend.com con teamroelcainc@gmail.com.
2. *Domains → Add domain → roelca.com*. Resend muestra los registros DNS (SPF, DKIM y MX de envío): se agregan en el paso 4.
3. *API Keys → Create*: guardar la llave para el paso 3.

## 3. Cloudflare Pages
1. En Cloudflare: *Workers & Pages → Create → Pages → Connect to Git* y elegir `roelcaweb`.
2. Build command: *(vacío)*. Build output directory: `public`.
3. *Settings → Environment variables* (Production):

| Variable | Valor |
| --- | --- |
| `RESEND_API_KEY` | la llave de Resend |
| `MAIL_FROM` | `Roelca <cotizaciones@roelca.com>` |
| `MAIL_COTIZACIONES` | correos que reciben cotizaciones, separados por coma |
| `MAIL_RH` | correos que reciben solicitudes de empleo y de constancias laborales |
| `MAIL_ADMIN` | correos que reciben solicitudes de constancias comerciales (si falta, se usa `MAIL_RH`) |
| `MAIL_GERENCIA` | correos que reciben el buzón y las valoraciones |
| `APPROVE_KEY` | texto secreto largo para firmar los enlaces de Aprobar / No publicar |
| `RATE_KEY` | opcional: si se define, el enlace de valoración debe traer `t` firmado (lo genera RoelcApp) |
| `BANXICO_TOKEN` | token gratuito de https://www.banxico.org.mx/SieAPIRest/ (tipo de cambio DOF, serie SF60653) |
| `ROELCAPP_WEBHOOK`, `ROELCAPP_KEY` | opcional, Fase 2: para registrar cotizaciones en RoelcApp |

Crear un espacio **KV** llamado `roelca-resenas` y ligarlo al proyecto con el nombre `RESENAS` (Settings → Functions → KV namespace bindings). Ahí se guardan las valoraciones pendientes y aprobadas. La sección "Opiniones" no aparece hasta que haya al menos un comentario aprobado.

Enlace de valoración que se manda al cliente al cerrar el embarque (WhatsApp o correo):
`https://www.roelca.com/#valorar?ref=LO-100871&emp=Nombre%20de%20la%20empresa`

4. Probar con la dirección `*.pages.dev` que da Cloudflare antes de cambiar el dominio.

## 4. Dominio (GoDaddy → Cloudflare)
Para usar `roelca.com` (sin www) en Cloudflare Pages, el DNS del dominio debe administrarlo Cloudflare. El dominio sigue registrado en GoDaddy; solo cambian los *nameservers*.

> **Antes de cambiar nada, revisar el correo.** Si usan correo `@roelca.com` (GoDaddy, Microsoft 365 o Google), anotar en GoDaddy todos los registros DNS actuales: **MX**, **TXT** (SPF), **CNAME** (autodiscover, etc.). Si no se copian, el correo deja de funcionar.

1. Respaldar el WordPress actual (archivos y base de datos) desde el panel del hosting.
2. En Cloudflare: *Add a site → roelca.com → plan Free*. Cloudflare importa los registros; comparar contra los anotados de GoDaddy y completar los que falten (sobre todo MX).
3. Agregar los registros que dio Resend (DKIM y los del subdominio de envío). Van en nombres propios (por ejemplo `send.roelca.com` y `resend._domainkey`), así que no se mezclan con el SPF del correo actual; copiarlos tal cual los muestra Resend.
4. En GoDaddy: *Mis dominios → roelca.com → DNS → Nameservers → Cambiar → Personalizados* y poner los dos que indique Cloudflare. El cambio tarda de minutos a 24 horas.
5. En Cloudflare Pages: *Custom domains* → agregar `roelca.com` y `www.roelca.com`.
6. Dar de alta el sitio en Google Search Console y enviar `sitemap.xml`.

## 5. Ajustes del día a día (en `public/index.html`)
- **Vacantes:** buscar `const VAC=[]` y agregar, por ejemplo:
  `['Operador de tractocamión (quinta rueda)','Cruces Nuevo Laredo ⇄ Laredo, TX.',['Licencia federal','Visa y FAST'],1]`.
  Si el puesto empieza con "Operador", el formulario pide los documentos de operador.
- **Módulos de Fase 2:** `const FEATURES={portal:false,alta:false,referencias:false}`. Se cambian a `true` cuando RoelcApp ya tenga el portal, el alta y las referencias. Mientras estén en `false`, "Regístrate", "Mi embarque", "Cuenta Espejo", "Descarga tu POD" y "Descarga tu Factura" abren WhatsApp con el mensaje listo.
- **WhatsApp:** `528671964690` aparece en los enlaces `wa.me`.
- **Personaje por temporada:** del 20 de noviembre al 6 de enero sale el navideño. Para agregar otra temporada, poner la imagen en `assets/` y agregarla en `MIMG` y `autoSeason`.
- **Textos en inglés:** las traducciones están en el objeto `I18N`.

## 6. Pendientes
- [ ] Lista de claves UN que maneja Roelca (pregunta frecuente y asistente).
- [ ] Dirección de ROELCA INC en Laredo, TX (aviso en inglés).
- [ ] Revisión legal de los dos avisos de privacidad (plazos de respuesta y fecha).
- [ ] Ficha de Google Business Profile para el enlace "Ver en Google Maps".
- [ ] Verificar en `datos.js` los nombres de cruce del XML de CBP (World Trade Bridge y Colombia Solidarity).
- [ ] Protección contra bots en los formularios (Cloudflare Turnstile).
- [ ] Fase 2: portal, cuenta espejo, alta y referencias conectados a RoelcApp (ver el resumen técnico).
