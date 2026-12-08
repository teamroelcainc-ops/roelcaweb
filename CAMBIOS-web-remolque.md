# SITIO WEB (repo roelcaweb) — Cuenta Espejo: «Remolque» y ejemplo 123456

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

- La etiqueta «Número de caja (remolque)» ahora dice **Remolque** (en inglés, «Trailer»).
- El ejemplo del campo es **123456**.
- Debajo: «Basta el número, sin la placa. Si tu servicio no lleva remolque, escribe tu referencia de cliente.»
- Los demás textos dicen «remolque» en lugar de «número de caja».
- Que baste el número sin la placa (52592 de «52592 74UX6U») lo hace el servidor: RoelcApp V00921 (`firebase deploy --only functions:consultarReferencia`).

## Archivos (reemplazan los de tu repo del sitio)
- `src/features/tracking/components/TrackingForm.tsx`
- `src/features/tracking/trackingSchema.ts`

## Commit sugerido
`Cuenta Espejo: campo Remolque con ejemplo 123456`
