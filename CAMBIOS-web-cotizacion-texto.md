# SITIO WEB (repo roelcaweb) — «Te enviará la cotización» en lugar de «el precio»

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

Pedido de Roelca: «el precio» no es como se dice; es «la cotización». Y si le urge, que mande WhatsApp.

- **Correo de confirmación al cliente**: «Un ejecutivo de Roelca te enviará la cotización en breve. ¿Te urge? Mándanos un WhatsApp al +52 867 196 4690.» El número abre WhatsApp. En inglés: «A Roelca representative will send you the quote shortly. In a hurry? Message us on WhatsApp at +52 867 196 4690.»
- **Página, al enviar la solicitud**: el mismo texto bajo «Solicitud COT-… enviada a …». El botón verde «Enviar por WhatsApp» sigue igual.

## Archivos (reemplazan los de tu repo del sitio)

- `functions/api/cotizacion.js`
- `src/features/quote/components/QuoteResult.tsx`
- `src/features/quote/components/QuoteSection.test.tsx`

## Comprobado

- Prueba del cotizador con el texto nuevo; la función del correo corrida con un envío simulado (español e inglés).
- `tsc -b`, `eslint .`, Prettier, pruebas, `vite build` y prerender.

## Commit sugerido

`Cotización: «te enviará la cotización» y WhatsApp si le urge`
