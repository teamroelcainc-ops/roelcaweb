# Avisos de privacidad, términos de uso y horarios 2027

Para revisar y publicar junto con los formatos nuevos de enero de 2027.

## Qué cambia

- **Aviso de privacidad.** Se reemplaza el borrador por el aviso 2027 aprobado por Dirección. La ventana muestra dos versiones con un selector: «Usuarios del sitio y RoelcApp» (la que se abre por defecto) y «Candidatos y empleados» (la que abre la bolsa de trabajo). Contacto: privacidad@roelca.com; encargada de datos personales: Nelda Inocencio Vensor; plazos ARCO de 20 + 15 días hábiles. Las versiones de socios comerciales y de videovigilancia no van en el sitio: se entregan en el alta de RoelcApp y en los letreros.
- **Términos de uso (nuevo).** Ventana «Términos de uso» con las 14 secciones, en el pie de página. Se abre también con `/terminos`, `/terms`, `#terminos` y `#terms`.
- **Ligas.** `/privacidad` y `/privacy` abren el aviso (el aviso cita www.roelca.com/privacidad).
- **Cotizador.** Antes de enviar se muestra el aviso corto y una casilla obligatoria «Leí y acepto el aviso de privacidad y los términos de uso», con ligas a los dos. La casilla no viaja al servidor. El mensaje de resultado aclara que el precio que obliga es el del tarifario firmado.
- **Bolsa de trabajo.** La casilla dice «aviso de privacidad para candidatos» y abre esa versión.
- **Buzón y constancias.** El texto bajo el formulario menciona el uso de los datos, el aviso y los términos.
- **Horarios (desde el 1 de enero de 2027).** Oficina: lunes a viernes de 9:00 a 19:00 y sábado de 8:00 a 14:00. Tráfico: lunes a viernes de 7:00 a 23:00 y sábado de 7:00 a 18:00. En contacto, preguntas frecuentes y asistente.
- **CTPAT.** «Lineamientos CTPAT» pasa a «Empresa validada en CTPAT» (sección Seguridad y asistente).
- **Asistente.** Los derechos sobre datos se piden a privacidad@roelca.com.
- **Claves UN de HAZMAT.** Lista de 40 claves que maneja Roelca (clases 2.1, 2.2, 3, 4.1, 4.2, 5.1, 6.1, 8 y 9) en `src/shared/constants/hazmatUnNumbers.ts`. En el cotizador aparecen como sugerencias al escribir la clave, con su descripción y clase; si la clave no está en la lista, se avisa que un ejecutivo la confirma (no se bloquea). Preguntas frecuentes y asistente ya no dicen «por confirmar».

## Antes de publicar

1. Confirmar que privacidad@roelca.com ya recibe correo.
2. Poner la fecha real en `PRIVACY_LAST_UPDATED` (`src/features/privacy/privacyContent.ts`) y `TERMS_LAST_UPDATED` (`src/features/terms/termsContent.ts`). Hoy dicen 1 de enero de 2027.
3. Publicar el mismo día que entran los horarios nuevos, o ajustar los textos de horario si se publica antes.
4. Confirmar con Bouchot el uso de la frase «Empresa validada en CTPAT» (no se usa el logo de CTPAT).

## Verificación

- `tsc -b`, `eslint .`, `vitest run` (145 pruebas), `vite build` y `prerender`: bien.
- `prettier --check .` marca 5 archivos que ya venían sin formato (`public/index.html`, `simulador/index.html`, `code-notes.md` y dos `CAMBIOS-*.md`); este cambio no los toca.
- No se corrió `npm run e2e` (Playwright). Las dos pruebas del cotizador ya marcan la casilla nueva.

## Casilla obligatoria en todos los formularios (17-dic-2026)

- Componente compartido `src/shared/legal/LegalConsent.tsx`: casilla «Leí y acepto el aviso de privacidad y los términos de uso» con ligas a los dos textos.
- Ahora es obligatoria también en **Solicitar constancia** y en el **Buzón** (quejas, sugerencias y felicitaciones): `acceptsLegal` en `certificateSchema` y `feedbackSchema`. Antes solo decían que al enviar se aceptaban.
- El cotizador ya la tenía; la solicitud de empleo ya pedía el aviso para candidatos.
- No cambia lo que se manda al servidor.
