# SITIO WEB (repo roelcaweb) — El asistente con el personaje de Año Nuevo 2027

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

- El personaje del asistente (botón flotante, encabezado del chat y bienvenida) lleva el gorro de **2027** del **26 de diciembre de 2026 al 6 de enero de 2027**.
- Del 20 al 25 de diciembre sigue el navideño, y desde el 7 de enero, el de siempre (gorra ROELCA).
- El de Año Nuevo es solo para 2027: el próximo diciembre vuelve el navideño hasta que haya imagen de 2028.

## Archivos (reemplazan los de tu repo del sitio)

- `src/assets/mascot-new-year.webp` (nuevo)
- `src/features/assistant/utils/season.ts`
- `src/features/assistant/utils/season.test.ts`
- `src/features/assistant/components/Assistant.tsx`

## Comprobado

- `tsc -b`, `eslint .` y Prettier sin problemas; pruebas: 145; `vite build` y captura de la página con el personaje nuevo.

## Commit sugerido

`Asistente: personaje de Año Nuevo 2027`
