# SITIO WEB (repo roelcaweb) — Todos los apartados editables desde RoelcApp (1 de 2)

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.
Aplícalo después de `roelcaweb-contenido-editable.zip` y `roelcaweb-servicio-editable.zip`.

- La web lee los **11 apartados** que se publican en RoelcApp → «Página Web» (V01182 y V01183).
- Ya usan lo publicado: **Inicio, Nosotros, Seguridad, Soluciones y Cotiza** (Servicio ya lo hacía).
- El resto (Opiniones, Preguntas frecuentes, Contacto, Bolsa de trabajo y Pie) va en el zip 2.
- Si un texto opcional se deja vacío (lema, subtítulo, texto chico arriba del título…), la web no lo muestra.
- Lo que hace cada botón o tarjeta no cambia. El número de WhatsApp tampoco.
- Mientras no haya nada publicado, se ve exactamente lo de hoy.

## Archivos

- `src/shared/siteContent/siteContentSchema.ts` (+ `siteContentSchema.test.ts`, `publishedSections.test.tsx` nuevo, `publishedDefaults.fixture.json` nuevo)
- `src/shared/components/SectionHeading.tsx`
- `src/features/home/components/HomeHero.tsx`, `about/components/AboutSection.tsx`, `safety/components/SafetySection.tsx`
- `src/features/solutions/components/SolutionsSection.tsx`, `quote/components/QuoteSection.tsx`

## Comprobado

- Pruebas: sin nada publicado (texto de siempre), con lo publicado y con lo que la app trae de inicio (se leen los 11 apartados).
- `tsc -b`, `eslint .`, prettier, pruebas (162), `vite build` y prerender.

## Commit sugerido

`Página web: Inicio, Nosotros, Seguridad, Soluciones y Cotiza muestran lo publicado en RoelcApp`
