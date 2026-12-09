# roelcaWeb — Feature(cotizador): botón «Limpiar formulario»

Pedido de Roelca: «Tienes que poner un botón de "limpiar formulario" y que borre todo e inicie de 0».

## Qué cambia

- Botón **Limpiar formulario** junto a «Configura tu servicio».
- Borra todo:
  - el servicio que se estaba armando;
  - los servicios ya agregados a «Tu cotización»;
  - los datos de contacto;
  - el resultado del envío.
- El cotizador vuelve a empezar sin ningún servicio elegido, aunque se haya llegado desde una tarjeta de «Servicio».
- Avisa: «Formulario limpio. Empieza de nuevo.»
- No pide confirmación, como se pidió.

## Archivos (reemplazan los de tu repo)

- `src/features/quote/components/QuoteSection.tsx`, `QuoteSection.css`, `QuoteSection.test.tsx`

## Commit sugerido

`feat(cotizador): botón Limpiar formulario`

## Pasos manuales

Ninguno. Aplícalo después del fix del flete (`SITIO-WEB-roelcaweb-1-fix-flete-cruce.zip`).
