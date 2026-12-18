# SITIO WEB (repo roelcaweb) — Cuenta Espejo: el estatus en la etiqueta y «¿Quieres ver más?» corto

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app.

- El estatus del servicio (por ejemplo «En Tránsito (a Aduana Mx)») va en la etiqueta de la derecha, junto a la referencia, donde antes decía «En proceso». Ya no se repite debajo de la referencia.
- La etiqueta conserva el color de la etapa: amarillo en proceso, verde completado, gris cancelado. La etapa se sigue diciendo a los lectores de pantalla.
- «¿Quieres ver más?» solo lleva su título y el botón **Iniciar sesión** (se quitó el texto largo).
- No depende del zip anterior (Iniciar sesión junto a Cerrar): se pueden aplicar en cualquier orden.

## Archivos (reemplazan los de tu repo del sitio)

- `src/features/tracking/components/TrackingForm.tsx`
- `src/features/tracking/components/TrackingForm.css`
- `src/features/tracking/components/TrackingForm.test.tsx` (nuevo)

## Comprobado

- `tsc -b`, `eslint .` y Prettier sin problemas; pruebas: 143.

## Commit sugerido

`Cuenta Espejo: estatus en la etiqueta y ¿Quieres ver más? corto`
