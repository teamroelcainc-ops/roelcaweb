# SITIO WEB (repo roelcaweb) — Cotizador: el WhatsApp lleva la lada del país

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

Pedido: agregar el código del país al WhatsApp de «Tus datos».

- Junto al WhatsApp, la lada: **+52 México** o **+1 USA/Canadá**. Empieza en +52; en la página en inglés, en +1.
- Se piden **10 dígitos** (si el cliente repite la lada, no se duplica) y se manda con su lada: «+52 867 196 4690».
- En el correo que le llega a Roelca, el WhatsApp del cliente es un enlace que abre la conversación.
- En teléfonos angostos la lada va arriba del número.

## Archivos (reemplazan los de tu repo del sitio)

- `src/features/quote/contactSchema.ts` (+ `contactSchema.test.ts`)
- `src/features/quote/components/QuoteContactForm.tsx`, `QuoteContactForm.css`
- `src/features/quote/utils/quoteRequest.ts` (+ `quoteRequest.test.ts`)
- `src/features/quote/components/QuoteSection.test.tsx`
- `functions/api/cotizacion.js`

Aplícalo después de `roelcaweb-cotizacion-texto.zip` (comparten `cotizacion.js` y `QuoteSection.test.tsx`; estos ya traen los dos cambios).

## Comprobado

- Pruebas del formulario y de la solicitud (+52 y +1); la función del correo corrida con un envío simulado.
- `tsc -b`, `eslint .`, pruebas (151), `vite build` y prerender; capturas en escritorio y teléfono.

## Commit sugerido

`Cotizador: el WhatsApp lleva la lada del país (+52 / +1)`
