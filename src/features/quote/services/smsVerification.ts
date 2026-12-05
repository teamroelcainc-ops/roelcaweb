import type { ConfirmationResult } from 'firebase/auth';
import { FIREBASE_CONFIG } from '../../../shared/firebase/firebaseConfig';

// Verificar el WhatsApp del cotizador con un código por SMS (Firebase Authentication, proveedor Teléfono).
// Firebase se carga solo cuando el visitante da «Verificar»: no pesa en la carga de la página.

const loadAuth = async () => {
  const [{ getApps, initializeApp }, authModule] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
  const app = getApps()[0] ?? initializeApp(FIREBASE_CONFIG);
  const auth = authModule.getAuth(app);
  auth.languageCode = document.documentElement.lang || 'es';
  return { auth, authModule };
};

let recaptcha: { clear: () => void } | null = null;

/** Manda el SMS. `buttonId` es el botón «Verificar»: ahí vive el reCAPTCHA invisible. */
export const sendSmsCode = async (phoneE164: string, buttonId: string): Promise<ConfirmationResult> => {
  const { auth, authModule } = await loadAuth();
  recaptcha?.clear();
  const verifier = new authModule.RecaptchaVerifier(auth, buttonId, { size: 'invisible' });
  recaptcha = verifier;
  return authModule.signInWithPhoneNumber(auth, phoneE164, verifier);
};

/**
 * Confirma el código y devuelve la credencial firmada por Google (ID token): el servidor la revisa para
 * marcar el WhatsApp como verificado. La sesión no se queda abierta en el navegador.
 */
export const confirmSmsCode = async (confirmation: ConfirmationResult, code: string): Promise<string> => {
  const { user } = await confirmation.confirm(code);
  const idToken = await user.getIdToken();
  const { auth, authModule } = await loadAuth();
  await authModule.signOut(auth);
  return idToken;
};

/** El código de error de Firebase (`auth/...`), o vacío. */
export const smsErrorCode = (error: unknown): string =>
  typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string' ? error.code : '';
