# SITIO WEB (repo roelcaweb) — Lápices para editar desde RoelcApp

Este zip es del SITIO WEB (repo roelcaweb), **no de Roelca-app**. Aplícalo después de `roelcaweb-apartados-2.zip`.

Va junto con **RoelcApp V01184**: en Configuración → «Página Web» se ve roelca.com tal cual, con un **✏️ Editar** en cada apartado.

- RoelcApp abre la web dentro de un marco con `?vistaPrevia=1`. En ese modo, la web:
  - pinta el **borrador** que le manda la app mientras se escribe, sin leer lo publicado;
  - pone un **✏️ Editar** en cada apartado. Al tocarlo, la app abre sus campos y el apartado se marca con un borde;
  - siempre muestra la Bolsa de trabajo y esconde el asistente flotante, que taparía los lápices.
- Solo acepta mensajes de `https://app.roelca.com` (en desarrollo, también de localhost). Nada se guarda en la web.
- `public/_headers`: solo esta página y `https://app.roelca.com` pueden mostrar la web en un marco. Se cambia `X-Frame-Options: SAMEORIGIN` por `Content-Security-Policy: frame-ancestors 'self' https://app.roelca.com`.
- Para los visitantes no cambia nada.

## Archivos

- `src/shared/preview/` (nuevo): `previewMode.ts`, `EditPencils.tsx`, `EditPencils.css`, `previewMode.test.tsx`
- `src/shared/siteContent/SiteContentProvider.tsx`, `src/app/App.tsx`, `src/features/jobs/components/JobsSection.tsx`
- `public/_headers`

## Comprobado

- Pruebas: solo RoelcApp puede mandar el borrador; un mensaje de otra dirección o con otra forma se ignora; los lápices avisan a la app y marcan el apartado.
- En navegador, con una página que habla como la app y la web dentro de un marco: el borrador se pinta, salen los lápices, el ✏️ avisa a la app y «ir a un apartado» baja hasta él.
- `tsc -b`, `eslint .`, prettier, pruebas (169), `vite build` y prerender.

## Commit sugerido

`Página web: lápices para editar desde RoelcApp (vista previa con el borrador)`
