# roelcaWeb — Cuenta Espejo: prefijo TR / FL / LO y guiones automáticos

Pedido de Omaf: en la referencia se elige TR, FL o LO y luego se escribe el número; los guiones los pone la página.

- **Referencia del servicio** = selector (TR, FL, LO) + número. El cliente escribe solo dígitos: `160626001` → `160626-001`. El guion aparece al escribir el séptimo dígito, así se puede borrar sin trabarse.
- Se consulta `TR-160626-001` (formato de RoelcApp: PREFIJO-DDMMYY-NNN). El consecutivo acepta 3 o 4 dígitos.
- Si pegan la referencia completa (`FL-160626-002`), se elige FL solo.
- Error claro si falta o está incompleta: «La referencia lleva 6 dígitos de la fecha y su consecutivo, por ejemplo 160626-001».
- El mensaje de WhatsApp lleva la referencia armada.
- Pruebas: formato, pegado, validación y la referencia que se consulta (`trackingSchema.test.ts`).

## Archivos (reemplazan los de tu repo)
- `src/features/tracking/trackingSchema.ts` y `trackingSchema.test.ts`
- `src/features/tracking/components/TrackingForm.tsx` y `TrackingForm.css`

## Commit sugerido
`Cuenta Espejo: prefijo TR/FL/LO y guiones automáticos en la referencia`

## Pasos manuales
Ninguno: no cambia el servidor (la consulta sigue recibiendo la referencia completa).
