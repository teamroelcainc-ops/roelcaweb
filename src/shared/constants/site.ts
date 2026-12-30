// Direcciones y secciones del sitio. Nunca se escriben a mano en los componentes.

/** Entrada a RoelcApp. `?entrar=1` le dice a la app que la persona viene de la web. */
export const APP_SIGN_IN_URL = 'https://app.roelca.com/?entrar=1';

/** Alta de socios: el cliente o proveedor se registra solo y recibe un código en su correo. */
export const PARTNER_SIGN_UP_URL = 'https://app.roelca.com/alta/registro';

/** Cuenta Espejo: función de RoelcApp que dice en qué estatus va un servicio (referencia + número de caja). */
export const TRACKING_URL = 'https://us-central1-roelcaapp.cloudfunctions.net/consultarReferencia';

export const WHATSAPP_NUMBER = '528671964690';

/** Funciones de Cloudflare Pages (carpeta functions/api). */
export const API_ROUTES = {
  certificate: '/api/constancia',
  /** Textos editables publicados desde RoelcApp → «Página Web». */
  content: '/api/contenido',
  feedback: '/api/buzon',
  jobApplication: '/api/empleo',
  liveData: '/api/datos',
  quote: '/api/cotizacion',
  reviews: '/api/resenas',
} as const;

export const SECTION_IDS = {
  home: 'inicio',
  about: 'nosotros',
  services: 'servicio',
  security: 'seguridad',
  solutions: 'soluciones',
  portal: 'portal',
  reviews: 'opiniones',
  faq: 'faq',
  contact: 'contacto',
  jobs: 'empleo',
} as const;

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS];
