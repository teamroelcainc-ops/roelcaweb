# SITIO WEB (repo roelcaweb) — «Servicio» muestra lo publicado desde RoelcApp (2 de 2)

Este zip es del SITIO WEB (repo roelcaweb). No va en Roelca-app. Aplícalo después de `roelcaweb-contenido-editable.zip`.

- La sección **«Servicio»** muestra el título, subtítulo, texto del enlace y las tarjetas (de 1 a 6) que el Admin publique en RoelcApp → «Página Web».
- Cada tarjeta lleva al cotizador con el servicio que el Admin eligió (Cruce, Flete u Otro).
- Mientras no haya nada publicado, se ve **exactamente lo de hoy**.

## Archivos

- `src/features/services/components/ServicesSection.tsx` (+ `ServicesSection.test.tsx`, nuevo)

## Comprobado

- Pruebas: sin nada publicado (texto de siempre) y con contenido publicado (textos, orden y enlace).
- Capturas en escritorio y teléfono con 4 tarjetas; el clic lleva al cotizador.
- `tsc -b`, `eslint .`, pruebas (156), `vite build` y prerender.

## Commit sugerido

`Servicio: muestra lo publicado desde RoelcApp → Página Web`
