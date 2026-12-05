// Configuración web del proyecto de Firebase de Roelca (roelcaapp), el mismo de RoelcApp. No es secreta:
// identifica el proyecto; la protección está en Firebase (dominios autorizados, política de SMS México/EUA).
// Este sitio solo la usa para verificar el WhatsApp con un código por SMS en el cotizador.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyALKDCQ8CXZjZgbzUO5Pre6x3ix5TkMeW4',
  authDomain: 'roelcaapp.firebaseapp.com',
  projectId: 'roelcaapp',
  appId: '1:913621885729:web:e844f7d83a1c6011d41460',
} as const;
