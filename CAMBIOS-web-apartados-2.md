# SITIO WEB (repo roelcaweb) — Todos los apartados editables desde RoelcApp (2 de 2)

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app. Aplícalo después de `roelcaweb-apartados-1.zip`.

- Usan lo publicado en RoelcApp → «Página Web»:
  - **Preguntas frecuentes**: título y cada pregunta con su respuesta, en el orden de la app (la primera, abierta);
  - **Contacto**: textos, dirección, horario y las 3 ubicaciones. «Ver en Google Maps» de la oficina busca la dirección publicada;
  - **Bolsa de trabajo**: textos y **vacantes**. El formulario ofrece las mismas vacantes; si el puesto empieza con «Operador», pide los documentos de operador;
  - **Opiniones**: el título (las opiniones siguen llegando de Google);
  - **Pie de página**: la línea de derechos.
- El número de WhatsApp y los enlaces de los puentes no cambian.
- Mientras no haya nada publicado, se ve exactamente lo de hoy.

## Archivos

- `src/features/faq/components/FaqSection.tsx`, `contact/components/ContactSection.tsx`, `reviews/components/ReviewsSection.tsx`
- `src/features/jobs/components/JobsSection.tsx`, `JobApplicationForm.tsx`, `jobs/hooks/useVacancies.ts` (nuevo)
- `src/features/layout/components/SiteFooter.tsx`
- `src/shared/siteContent/publishedSections2.test.tsx` (nuevo)

## Comprobado

- Pruebas: sin nada publicado (8 preguntas, oficina y «sin vacantes» de siempre) y con lo publicado (preguntas, dirección y mapa, vacante con sus etiquetas y el formulario con ese puesto, pie).
- Capturas de Preguntas frecuentes y Contacto con contenido publicado.
- `tsc -b`, `eslint .`, prettier, pruebas (164), `vite build` y prerender.

## Commit sugerido

`Página web: Preguntas frecuentes, Contacto, Bolsa de trabajo, Opiniones y Pie muestran lo publicado en RoelcApp`
