# SITIO WEB (repo roelcaweb) — Movimiento: origen y destino opcionales («Distancia Normal»)

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

Pedido de Roelca: pedir obligatorio el origen y el destino de un movimiento «puede espantarlos».

- En **Movimiento**, «Origen (opcional)» y «Destino (opcional)» ya no son obligatorios. Debajo dice: «Si aún no los tienes, déjalos en blanco: lo cotizamos con distancia normal.»
- **Sin origen ni destino**: el servicio se escribe «Movimiento - Caja - Cargada - Nuevo Laredo - **Distancia Normal**» y el botón dice **«+ Agregar con Distancia Normal»**. Así llega en la cotización, el correo y el WhatsApp.
- **Con origen y destino**: igual que antes («Patio a Bodega») y el botón «+ Agregar a la cotización».
- **Con uno solo**: «Desde Patio» o «Hasta Bodega».
- Cruce y Flete no cambian (el flete sigue pidiendo origen y destino para cotizar la ruta).

## Archivos (reemplazan los de tu repo del sitio)

- `src/features/quote/utils/serviceLegend.ts`
- `src/features/quote/utils/serviceLegend.test.ts`
- `src/features/quote/components/ServiceConfigurator.tsx`
- `src/features/quote/components/ServiceConfigurator.test.tsx` (nuevo)

## Comprobado

- Pruebas del renglón del servicio y del formulario (con y sin origen/destino).
- `tsc -b`, `eslint .`, pruebas (148), `vite build` y prerender; captura del formulario en la página compilada.

## Commit sugerido

`Cotización: movimiento con origen y destino opcionales (Distancia Normal)`
