import { z } from 'zod';
import { SECTION_IDS } from '../constants/site';
import { IS_BROWSER } from '../utils/environment';

// Vista previa para editar: RoelcApp → Configuración → «Página Web» abre esta misma página dentro de un marco con
// ?vistaPrevia=1. En ese modo la web no lee lo publicado: pinta el BORRADOR que le manda la app mientras el Admin
// escribe, y pone un ✏️ en cada apartado que le avisa a la app cuál abrir. Nada de esto se guarda aquí.
// Solo se aceptan mensajes de RoelcApp, y solo RoelcApp puede mostrar la web en un marco (public/_headers).

export const PREVIEW_PARAM = 'vistaPrevia';

/** Direcciones de RoelcApp que pueden mandar el borrador. En desarrollo, también localhost. */
export const EDITOR_ORIGINS: readonly string[] = ['https://app.roelca.com'];

export const isEditorOrigin = (origin: string, allowLocalhost: boolean = import.meta.env.DEV): boolean =>
  EDITOR_ORIGINS.includes(origin) || (allowLocalhost && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin));

/** ¿La página está abierta dentro de RoelcApp para editarla? */
export const isPreviewMode = (): boolean => {
  if (!IS_BROWSER) return false;
  const framed = window.self !== window.top;
  return framed && new URLSearchParams(window.location.search).get(PREVIEW_PARAM) === '1';
};

/** La dirección de la app que abrió el marco, si es una permitida (null si no). */
export const editorOrigin = (): string | null => {
  if (!IS_BROWSER) return null;
  const ancestor = window.location.ancestorOrigins?.[0];
  let origin = ancestor ?? '';
  if (!origin && document.referrer) {
    try {
      origin = new URL(document.referrer).origin;
    } catch {
      origin = '';
    }
  }
  return origin && isEditorOrigin(origin) ? origin : null;
};

/** Los apartados con ✏️: la clave que entiende la app y dónde está cada uno en la página. */
export const EDITABLE_SECTIONS = [
  { key: 'inicio', name: 'Inicio', selector: `#${SECTION_IDS.home}` },
  { key: 'nosotros', name: 'Nosotros', selector: `#${SECTION_IDS.about}` },
  { key: 'servicio', name: 'Servicio', selector: `#${SECTION_IDS.services}` },
  { key: 'seguridad', name: 'Seguridad', selector: `#${SECTION_IDS.security}` },
  { key: 'soluciones', name: 'Soluciones', selector: `#${SECTION_IDS.solutions}` },
  { key: 'cotiza', name: 'Cotiza', selector: `#${SECTION_IDS.portal}` },
  { key: 'opiniones', name: 'Opiniones', selector: `#${SECTION_IDS.reviews}` },
  { key: 'preguntas', name: 'Preguntas frecuentes', selector: `#${SECTION_IDS.faq}` },
  { key: 'contacto', name: 'Contacto', selector: `#${SECTION_IDS.contact}` },
  { key: 'empleo', name: 'Bolsa de trabajo', selector: `#${SECTION_IDS.jobs}` },
  { key: 'pie', name: 'Pie de página', selector: 'footer.site-footer' },
] as const;

export type EditableSectionKey = (typeof EDITABLE_SECTIONS)[number]['key'];
const SECTION_KEYS = EDITABLE_SECTIONS.map(({ key }) => key) as [EditableSectionKey, ...EditableSectionKey[]];

/** Lo que manda la app: el borrador completo, a qué apartado ir y cuál se está editando. */
const editorMessageSchema = z.discriminatedUnion('tipo', [
  z.object({ fuente: z.literal('roelca-app'), tipo: z.literal('contenido'), contenido: z.unknown() }),
  z.object({ fuente: z.literal('roelca-app'), tipo: z.literal('ir'), apartado: z.enum(SECTION_KEYS) }),
  z.object({ fuente: z.literal('roelca-app'), tipo: z.literal('activo'), apartado: z.enum(SECTION_KEYS).nullable() }),
]);
export type EditorMessage = z.infer<typeof editorMessageSchema>;

/** Un mensaje de la app que abrió el marco; cualquier otro (otra dirección, otra forma) se ignora. */
export const readEditorMessage = (event: MessageEvent, origin: string | null): EditorMessage | null => {
  if (!origin || event.origin !== origin) return null;
  const result = editorMessageSchema.safeParse(event.data);
  return result.success ? result.data : null;
};

/** Avisa a la app (la página está lista o se tocó un ✏️). */
export const tellEditor = (
  message: { tipo: 'lista' } | { tipo: 'editar'; apartado: EditableSectionKey },
  origin: string | null = editorOrigin(),
): void => {
  if (!origin || !IS_BROWSER) return;
  window.parent.postMessage({ fuente: 'roelca-web', ...message }, origin);
};
