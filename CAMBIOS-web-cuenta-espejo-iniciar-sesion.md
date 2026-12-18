# SITIO WEB (repo roelcaweb) — Cuenta Espejo: «Iniciar sesión» junto a «Cerrar»

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

- La ventana **Cuenta Espejo** tiene **Iniciar sesión** en el encabezado, a la izquierda de **Cerrar** (en inglés, «Sign in»).
- Lleva a RoelcApp, a la misma dirección que el «Iniciar sesión» de arriba de la página (`https://app.roelca.com/?entrar=1`).
- Va en azul marino, del mismo tamaño que «Cerrar», con el icono de persona del encabezado.
- En teléfono, si no caben en una línea con el título, los dos botones bajan a la derecha.
- La ventana común (`Dialog`) acepta ahora botones extra en el encabezado (`actions`); las demás ventanas (buzón, constancias, privacidad) no cambian.

## Archivos (reemplazan los de tu repo del sitio)

- `src/shared/components/Dialog.tsx`
- `src/shared/components/Dialog.css`
- `src/features/tracking/components/TrackingDialog.tsx`
- `src/features/tracking/components/TrackingDialog.test.tsx` (nuevo)

## Comprobado

- `tsc -b`, `eslint .` y Prettier sin problemas; pruebas: 141 (antes 140).
- e2e: «Iniciar sesión» del encabezado sigue pasando en escritorio y celular.

## Commit sugerido

`Cuenta Espejo: botón Iniciar sesión junto a Cerrar`
