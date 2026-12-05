# code-notes — rosales-app

## Mapa del proyecto (actualizado 2026-11-29)

**Qué es:** programa de puntos y recompensas para clientes ("Ultra Parts" por defecto; el nombre y el logo se configuran en `settings/empresa`). Un punto por registro/factura; los puntos se canjean por crédito en dólares según niveles.

**Stack:** React 19 + TypeScript 6 + Vite 8, Firebase 12 (Auth + Firestore + Functions), lucide-react. Sin router, sin gestor de estado externo, sin librería de validación. Tests: Vitest en la app, `node:test` en `functions/` y `@firebase/rules-unit-testing` para las Security Rules.

**Plan de Firebase:** Spark durante el desarrollo; pasa a Blaze en la entrega (necesario para Cloud Functions, Cloud Scheduler y Secret Manager).

**Estructura:**

- `src/App.tsx` — navegación por estado (`currentView`), sin URLs. La sesión sale de `firebaseUser`: si se cierra (en otra pestaña o por tiempo) vuelve al Login.
- `src/context/AuthContext.tsx` — perfil (`usuarios/{uid}`), rol (`catalogo_roles`) y helpers `puedeVer`, `puedeHacer`, `verSoloPropios`. Sin perfil, cierra la sesión y deja el motivo en `accesoDenegado` (lo muestra el Login).
- `src/components/layout.tsx` — menú lateral filtrado por `puedeVer`; monta `useSessionTimeout`.
- `src/features/` — una vista por archivo: `Clients`, `Rewards` (registro de puntos), `RewardReport` (saldos, canjes, vencidos), `Settings` + `CompanyIdentity` + `RewardNotifications` (avisos de vencimiento, con su `.css`), `Users`, `Roles`, `Login`. Cada vista oculta los botones que el rol no permite (`puedeHacer`).
- `src/hooks/` — `useCompany` (identidad en tiempo real), `useDebounce`, `useSessionTimeout` (cierre de sesión configurado en Configuración).
- `src/utils/userManagement.ts` — crear usuario con una app secundaria de Auth y correo para establecer contraseña.
- `src/utils/rewardCycles.ts` — función pura que calcula el saldo vigente y los ciclos vencidos de un cliente (la usan RewardReport y la Cloud Function).
- `src/utils/notificationTemplates.ts` — configuración de avisos, variables `{nombre}`…, plantillas, ajuste y conteo de SMS (lo usan la tarjeta de avisos y la Cloud Function).
- `functions/` — Cloud Functions (TypeScript, ESM, Node 22): `notifyExpiringRewards` (diaria) y `sendTestNotification` (botón "Enviar prueba"). Compila también los dos archivos compartidos de `src/utils` (`rootDir: ".."`), así que **deben seguir siendo puros** (sin React, Vite ni Firebase).
- `firestore.rules` + `tests/rules/` — Security Rules por rol y sus tests (emulador). **No están en `firebase.json`** a propósito: nada las despliega por accidente (ver "Security Rules: despliegue").
- `firebase.json` — solo declara `functions` y los emuladores.
- `.github/workflows/ci.yml` — CI en GitHub Actions: app (tipos, lint contra línea base, tests y build), functions (tests) y rules (tests en el emulador).
- `scripts/check-lint-baseline.mjs` — falla si el lint empeora respecto a la línea base.
- `src/firebase.ts` — configuración web de Firebase escrita en el código (no es secreta; la protección la dan las Rules).

**Colecciones de Firestore:** `clients`, `reward_transactions`, `usuarios`, `catalogo_roles`, `settings/rewards_config` (niveles, tope, meses de vencimiento y tiempo de sesión), `settings/empresa`, `settings/notificaciones` (avisos: canales, días y textos), `reward_notifications` (registro de avisos enviados; solo lo escribe la Cloud Function).

**Patrones actuales:**

- Datos: `onSnapshot` sobre colecciones completas en Clients, Rewards y RewardReport; `getDocs` en Users y Roles. Acceso directo a Firestore desde cada vista, sin capa de services.
- Estilos: `index.css` global + mucho `style={{}}` en línea en los archivos viejos. Los archivos nuevos o rediseñados (`RewardNotifications`, `Login`) usan su `.css` con clases y las variables de marca (`--primary` rojo, `--secondary` negro).
- Errores: `console.error` + `alert`/`window.confirm` en los archivos viejos. No hay Error Boundary.
- Fechas: strings `YYYY-MM-DD` en hora local; se muestran con `formatSpanishDate` (helper repetido en cada archivo).
- Roles: esquema nuevo `permisos` (vista × CRUD) y `scope`; se lee también el legacy `vistas`. Los registros nuevos guardan `creadoPor` (uid). El alcance "propios" filtra las listas de Clientes y Registro de Puntos; el Reporte usa siempre todos los puntos (el saldo depende de todos).

**Lo que no está en el repo:** `CLAUDE.md`.

## Línea base

| Comprobación    | 2026-11-29 (inicio)                | Actual                                                                                                                          |
| --------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `tsc -b`        | 0 errores                          | 0 errores                                                                                                                       |
| `eslint .`      | 26 problemas (25 errores, 1 aviso) | 25 problemas (24 errores, 1 aviso): `node scripts/check-lint-baseline.mjs`                                                      |
| Tests           | No había                           | App: 15 (`npm test`) · Functions: 39 (`cd functions && npm test`) · Rules: 15 (`cd tests/rules && npm test`, requiere emulador) |
| `npm run build` | Correcto (aviso: chunk de 649 kB)  | Correcto                                                                                                                        |

Regla: no empeorar estos números. Si el lint mejora, baja `BASELINE` en `scripts/check-lint-baseline.mjs`.

## Decisiones

- 2026-11-29 — Las fechas que se guardan "de hoy" (punto nuevo en Rewards y canje en RewardReport) usan la fecha local del navegador en lugar de `toISOString()` (UTC), que de noche guardaba la fecha del día siguiente. Los registros ya guardados no se modifican.
- 2026-11-29 — Regla de vencimiento confirmada por el cliente: los puntos vencidos se pierden y no se recuperan. El plazo empieza al alcanzar un nivel y dura `expirationMonths`; si termina sin canje, todo el saldo de ese ciclo se pierde y los puntos siguientes empiezan desde 0. El día del vencimiento todavía se puede canjear. Cada ciclo vencido aparece en la pestaña Vencidos (puede haber varios por cliente). El saldo nunca queda negativo: un canje antiguo hecho con puntos recuperados por el bug no deja al cliente en deuda. Los movimientos del mismo día se ordenan por `createdAt`. El cálculo es solo de lectura: no se modifica ningún documento.
- 2026-11-29 — Avisos de vencimiento (aprobado con Twilio):
  - Cloud Function programada `notifyExpiringRewards`, todos los días a las 9:00 a. m. (hora de Caracas). Avisa si el crédito vence dentro de `daysBefore` días (0 = el mismo día). Clientes sin crédito, sin contacto, eliminados o con "No enviar avisos": no reciben aviso.
  - Un solo aviso por canal y por vencimiento: `reward_notifications/{clientId}_{fechaVencimiento}` guarda `email`/`sms` con `status` (`sending` | `sent` | `failed`), `attempts`, `to` y `error`. Si falla, reintenta en las ejecuciones siguientes hasta 3 intentos. Un `sending` con más de 30 min se considera abandonado.
  - Email por SMTP con nodemailer (Gmail, Zoho, Outlook o SendGrid); el remitente lleva el nombre de la empresa. SMS por la API REST de Twilio, sin SDK.
  - Los teléfonos se pasan a E.164 con el código de país `SMS_COUNTRY_CODE` (58): `0412…` → `+58412…`.
  - Antes de enviar el SMS, las tildes que no son GSM-7 (á, í, ó, ú) se convierten a la vocal sin tilde. Así un nombre como "María" no pasa el SMS a Unicode, que tiene 70 caracteres por SMS y cuesta el doble. La é, la ñ, la ü, ¿ y ¡ se mantienen.
  - Ambos canales vienen **desactivados** por defecto: la función no envía nada hasta que se activan en Configuración.
  - "Enviar prueba" (`sendTestNotification`): solo para roles con "editar" en Configuración (se comprueba en el servidor). Usa los textos de pantalla aunque no estén guardados y pone "[Prueba]" en el asunto.
  - Clientes → "No enviar avisos de vencimiento" guarda `noNotifications: true` en el cliente.
- 2026-11-29 — Acceso:
  - Un usuario autenticado **sin perfil** ya no recibe acceso total: se cierra su sesión y el Login explica el motivo. Es el caso de los usuarios "eliminados" desde la pantalla Usuarios.
  - El cierre de sesión por tiempo (Configuración → Seguridad de la Sesión) ahora se aplica. Más de ~24,8 días se programa por tramos (límite de `setTimeout`).
  - Se eliminó la restricción por IP de oficina del Login: nunca se ejecutaba (leía `userData.roles`, que ningún usuario tiene) y se comprobaba en el navegador después de abrir la sesión. Si se quiere, debe hacerse en el servidor.
  - No se puede eliminar un rol con usuarios asignados (por `roleId` o, en datos viejos, por nombre).
- 2026-11-29 — Datos:
  - Editar un cliente actualiza sus movimientos en lotes de 500 (antes fallaba con más de 499 movimientos). Ya no es atómico entre lotes: si falla a mitad, volver a guardar termina el cambio.
  - Los clientes eliminados no aparecen en Pendientes (no se puede canjear su crédito) y al eliminar un cliente con puntos se avisa antes.
  - Permisos CRUD en todas las vistas: Reporte de Recompensas usa "crear" para canjear y "eliminar" para deshacer un canje. Configuración sin "editar" es de solo lectura.

- 2026-11-29 — Login rediseñado con el formato de tarjeta dividida (referencia del cliente), en los colores de la marca:
  - Panel izquierdo en degradado rojo con el logo de `settings/empresa` (o la inicial si no hay logo), la bienvenida, el eslogan y 3 ventajas de la app.
  - Panel derecho con el formulario de siempre: misma lógica de acceso, recuperación de contraseña y mensajes.
  - En lugar de "Crear cuenta" dice que pidan acceso al administrador: la app no tiene registro propio.
  - Por debajo de 900px el panel de marca pasa arriba y las ventajas se ocultan.

## Security Rules: despliegue

1. Con Java 21 y Firebase CLI instalados: `cd tests/rules`, `npm install` y `npm test`. Deben pasar los 15 tests. El CI de GitHub también los ejecuta en cada push.
2. Antes de desplegar, comprueba en la consola que **todos** los documentos de `usuarios` tienen `roleId`. Los perfiles muy viejos que solo tienen `role` (el nombre) se quedarían sin acceso: edítalos en la pantalla Usuarios y vuelve a asignarles el rol.
3. Guarda una copia de las reglas actuales (Firestore → Reglas en la consola; también quedan en su historial).
4. Añade a `firebase.json` el bloque `"firestore": { "rules": "firestore.rules" }` y ejecuta `firebase deploy --only firestore:rules`.
5. Prueba la app con un admin y con un rol limitado. Si algo falla, restaura la versión anterior desde el historial de reglas de la consola.

## Avisos de vencimiento: activación al pasar a Blaze

1. Cambia el proyecto `rosales-app-fbc3e` a Blaze. Instala el CLI (`npm i -g firebase-tools`) y ejecuta `firebase login`.
2. `cd functions`, `npm install` y `npm test`.
3. **Email (Gmail):** activa la verificación en 2 pasos en la cuenta que envía y crea una contraseña de aplicación. Luego ejecuta `firebase functions:secrets:set SMTP_PASSWORD`. Con Zoho u Outlook se usa la contraseña SMTP de ese proveedor.
4. **SMS (Twilio):** compra un número o crea un Messaging Service. En _Messaging → Settings → Geo permissions_ habilita **Venezuela**. Luego ejecuta `firebase functions:secrets:set TWILIO_AUTH_TOKEN`.
5. `firebase deploy --only functions`. La primera vez pide `SMTP_USER`, `TWILIO_ACCOUNT_SID` y `TWILIO_FROM` (los demás tienen valor por defecto) y los guarda en `functions/.env.rosales-app-fbc3e`. Esos valores no son secretos y pueden ir al repo.
6. En la app: Configuración → Avisos de vencimiento → "Enviar prueba" a tu correo y a tu teléfono. Si llegan bien, activa los canales y guarda.
7. Revisa los resultados con `firebase functions:log` y en la colección `reward_notifications`. Para ejecutarla sin esperar a las 9:00: Google Cloud Console → Cloud Scheduler → "Forzar ejecución". Avisará a **todos** los clientes que estén dentro del plazo.

**Prueba sin clientes reales (sirve en Spark):**

- Crea `functions/.env.local` con `SMTP_USER`, `TWILIO_ACCOUNT_SID` y `TWILIO_FROM`, y `functions/.secret.local` con `SMTP_PASSWORD` y `TWILIO_AUTH_TOKEN`. Ambos están en `.gitignore` por `*.local`.
- Terminal 1: `firebase emulators:start --only firestore --project demo-rosales-app`.
- En la UI del emulador crea:
  - `settings/notificaciones` con `emailEnabled: true` y/o `smsEnabled: true`.
  - Un cliente con **tu** correo y teléfono.
  - 5 `reward_transactions` (`clientId`, `date`, `pointsEarned: 1`) con fechas de hace casi 3 meses.
- Terminal 2: `cd functions`, `npm run build` y `firebase functions:shell --project demo-rosales-app`, y dentro `notifyExpiringRewards()`. El shell usa el emulador de Firestore que esté corriendo. Con un proyecto `demo-` nunca toca datos reales, pero el SMTP y Twilio sí envían de verdad, a tus datos.

## Pendiente (no aplicado a propósito)

- Saldo por cliente precalculado y paginación (hoy se leen colecciones completas). Cambia el modelo de datos y necesita un script de migración: conviene cuando el volumen lo pida, no antes de la entrega.
- Migrar los estilos en línea, `alert`/`confirm` y los helpers repetidos de los archivos viejos. Es un refactor por archivo, sin cambio de comportamiento, para hacer después de la entrega.
- Validación de tipos de datos en las Security Rules (hoy controlan quién escribe, no qué forma tienen los datos).
- `index.css`: las clases del login viejo (`login-wrapper`, `login-card`, `login-header`, `input-with-icon`, `login-options`, `btn-link`, `btn-block`, `divider`, `btn-login-outline`) ya no se usan. `login-error` no existe, pero `Users.tsx` la usa, así que sus errores se ven sin estilo.

- Correo de confirmación al cliente (cotización): sale desde el buzón de cotizaciones (mismo remitente y respuesta, sin Reply-To distinto, que Outlook/Hotmail marcan como sospechoso), con plantilla completa, pie con datos de Roelcainc y versión en texto. Llegaba a Junk en Hotmail.
- Cotizador: WhatsApp con selector de lada (+52 México / +1 EUA), exige 10 dígitos sin lada y manda E.164 (+52…) a /api/cotizacion; el correo interno lo muestra como enlace wa.me. Input del teléfono con width:0 + flex:1 para que no se salga de la tarjeta en celular.
- Teléfonos de Bolsa de trabajo y Buzón (queja): mismo selector de lada con el componente compartido src/shared/forms/PhoneField (+ phone.ts: nationalDigits, phoneE164). Constancias y el contacto opcional del Buzón aceptan correo o teléfono en un solo campo: se dejaron así.
- Cotización: botón «Confirmar mi correo» (enlace firmado HMAC, sin guardar nada; /api/confirmar GET muestra el botón y POST confirma, para que el escaneo de enlaces de Outlook no confirme solo) → aviso «✅ Correo confirmado · folio» a MAIL_COTIZACIONES. Pantalla final: «Recibir mi cotización por WhatsApp» con el folio.
- Cotizador WhatsApp primero: nombre + WhatsApp obligatorios, correo opcional. Paso «Verificar» = código por SMS (Firebase Auth del proyecto roelcaapp, cargado solo al dar clic; signInWithPhoneNumber y signOut al confirmar). El ID token viaja en `verificacion`; el worker lo revisa sin dependencias (RS256 con llaves de Google, aud/iss roelcaapp) y marca WhatsApp ✅. Si el SMS falla por el servicio, se permite cotizar sin verificar (⚠ en el aviso). «Cotizar por WhatsApp» registra el folio y abre WhatsApp con la cotización.
- «Confirmar mi correo» con un solo clic: la página GET manda el POST sola con un script (los revisores de enlaces no ejecutan scripts; sin scripts queda el botón).
