# roelcaWeb — Update(cuenta espejo): información mínima y «Iniciar sesión» para ver más

Pedido de Roelca:

- «too much information para esta parte… debería decir el tipo de servicio»
- «ofrecer la opción de Iniciar Sesión para ver más información»
- «y luego sugerir Consultar otra Referencia»
- «No podemos dar ubicación exacta, ni más datos que comprometan la carga»

## Qué cambia

- El resultado muestra solo:
  - la referencia y su etapa (En proceso / Completado / Cancelado);
  - el **último estatus**;
  - **Servicio**: `Cruce de Importación - Caja - Cargada - 240 Nldo - Laredo - Nuevo Laredo`;
  - la fecha de servicio y la hora de actualización.
- Se quitaron el origen y destino (nombres de empresas) y el historial del servicio.
- Recuadro **«¿Quieres ver más?»**: «Inicia sesión para ver la ubicación satelital, el origen y el destino, y el costo del servicio con sus costos adicionales», con el botón **Iniciar sesión** (va a app.roelca.com, igual que el del encabezado).
- Debajo, **Consultar otra referencia**.
- La página entiende la respuesta del servidor de antes y la nueva (V00927 de RoelcApp).

## Archivos (reemplazan los de tu repo)

- `src/features/tracking/trackingSchema.ts` (+ `.test.ts`)
- `src/features/tracking/components/TrackingForm.tsx`, `TrackingForm.css`

## Commit sugerido

`update(cuenta espejo): información mínima e Iniciar sesión para ver más`

## Pasos manuales

Desplegar en RoelcApp la V00927 (`firebase deploy --only functions:consultarReferencia`): es la que deja de mandar el origen, el destino y la bitácora. El orden no importa.
