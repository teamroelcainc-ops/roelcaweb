import { z } from 'zod';
import type { BilingualText } from '../i18n/language';
import { QUOTE_START_SERVICES } from '../quoteStart/QuoteStartContext';
import type { QuoteStartService } from '../quoteStart/QuoteStartContext';

// Textos que el Admin edita en RoelcApp → Configuración → «Página Web» y publica. Llegan de GET /api/contenido
// (functions/api/contenido.js) con nombres en español: su contrato es el de la app (shared/dominio/paginaWeb.ts).
// Aquí se valida y se pasa al modelo del sitio. Cada apartado se revisa por separado: si falta o no tiene la
// forma esperada, esa sección muestra su texto de siempre. Todo se pinta como texto (nunca HTML).
// Lo que cada tarjeta o botón HACE (a dónde lleva, qué abre) y el número de WhatsApp siguen en el código.

/** Íconos que la app deja elegir para las tarjetas de «Servicio». */
export const SERVICE_ICONS = ['cruce', 'flete', 'caja'] as const;
export type ServiceIcon = (typeof SERVICE_ICONS)[number];

export type ServiceCard = {
  icon: ServiceIcon;
  title: BilingualText;
  description: BilingualText;
  /** Con qué servicio abre el cotizador su «Cotizar →». */
  quoteService: QuoteStartService;
};

export type ServicesContent = {
  title: BilingualText;
  lead: BilingualText;
  actionLabel: BilingualText;
  cards: readonly ServiceCard[];
};

export type HomeContent = { title: BilingualText; tagline: BilingualText; established: BilingualText; quote: BilingualText };
export type AboutContent = {
  eyebrow: BilingualText;
  title: BilingualText;
  topics: readonly { label: BilingualText; body: BilingualText }[];
};
export type SafetyContent = {
  title: BilingualText;
  lead: BilingualText;
  steps: readonly { title: BilingualText; description: BilingualText }[];
};
export type SolutionsContent = Record<
  | 'title'
  | 'lead'
  | 'quoteTitle'
  | 'quoteDescription'
  | 'quoteAction'
  | 'shipmentTitle'
  | 'shipmentDescription'
  | 'shipmentAction'
  | 'shipmentMessage'
  | 'contactTitle'
  | 'contactDescription'
  | 'contactAction'
  | 'assistantTitle'
  | 'assistantDescription'
  | 'assistantAction',
  BilingualText
>;
export type QuoteHeadingContent = { eyebrow: BilingualText; title: BilingualText; configureHint: BilingualText };
export type HeadingContent = { eyebrow: BilingualText; title: BilingualText };
export type FaqContent = HeadingContent & { items: readonly { question: BilingualText; answer: BilingualText }[] };
export type LocationText = { title: BilingualText; description: BilingualText };
export type ContactContent = Record<
  'eyebrow' | 'title' | 'lead' | 'whatsApp' | 'whatsAppMessage' | 'office' | 'address' | 'hours' | 'mapsHint',
  BilingualText
> & {
  locations: Record<'office' | 'worldTradeBridge' | 'colombiaBridge', LocationText>;
};
export type PublishedVacancy = { position: BilingualText; summary: BilingualText; tags: readonly BilingualText[] };
export type JobsContent = {
  eyebrow: BilingualText;
  title: BilingualText;
  noVacancies: BilingualText;
  vacancies: readonly PublishedVacancy[];
};
export type FooterContent = { legal: BilingualText };

/** Cada apartado: null si no hay nada publicado (o no llegó bien) y la sección usa su texto de siempre. */
export type SiteContent = {
  home: HomeContent | null;
  about: AboutContent | null;
  services: ServicesContent | null;
  safety: SafetyContent | null;
  solutions: SolutionsContent | null;
  quote: QuoteHeadingContent | null;
  reviews: HeadingContent | null;
  faq: FaqContent | null;
  contact: ContactContent | null;
  jobs: JobsContent | null;
  footer: FooterContent | null;
};

export const EMPTY_SITE_CONTENT: SiteContent = {
  home: null,
  about: null,
  services: null,
  safety: null,
  solutions: null,
  quote: null,
  reviews: null,
  faq: null,
  contact: null,
  jobs: null,
  footer: null,
};

const MAX_TEXT = 1500;

/** Si el inglés llega vacío, se muestra el español. */
const toBilingual = ({ es, en }: { es: string; en: string }): BilingualText => ({ es, en: en || es });
/** Español obligatorio. */
const text = z.object({ es: z.string().trim().min(1).max(MAX_TEXT), en: z.string().trim().max(MAX_TEXT) }).transform(toBilingual);
/** Puede venir vacío: la sección no lo muestra. */
const optionalText = z.object({ es: z.string().trim().max(MAX_TEXT), en: z.string().trim().max(MAX_TEXT) }).transform(toBilingual);
const list = <T extends z.ZodTypeAny>(item: T, min: number, max: number) => z.array(item).min(min).max(max);

/** «Licencia federal, Visa y FAST» → una etiqueta por cada parte, emparejando español e inglés por posición. */
const splitTags = ({ es, en }: BilingualText): BilingualText[] => {
  const parts = (value: string) =>
    value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
  const [spanish, english] = [parts(es), parts(en)];
  return Array.from({ length: Math.max(spanish.length, english.length) }, (_, index) => {
    const tagEs = spanish[index] ?? english[index] ?? '';
    return { es: tagEs, en: english[index] ?? tagEs };
  });
};

const schemas = {
  home: z
    .object({ titulo: text, lema: optionalText, fundada: optionalText, boton: text })
    .transform(({ titulo, lema, fundada, boton }): HomeContent => ({ title: titulo, tagline: lema, established: fundada, quote: boton })),
  about: z
    .object({ etiqueta: optionalText, titulo: text, temas: list(z.object({ nombre: text, texto: text }), 1, 6) })
    .transform(({ etiqueta, titulo, temas }): AboutContent => ({
      eyebrow: etiqueta,
      title: titulo,
      topics: temas.map(({ nombre, texto }) => ({ label: nombre, body: texto })),
    })),
  services: z
    .object({
      titulo: text,
      subtitulo: optionalText,
      enlace: text,
      tarjetas: list(
        z.object({
          // Un ícono o servicio que esta versión del sitio no conoce no tumba la tarjeta: usa el genérico.
          icono: z.enum(SERVICE_ICONS).catch('caja'),
          titulo: text,
          texto: text,
          cotizar: z.enum(QUOTE_START_SERVICES).catch('other'),
        }),
        1,
        6,
      ),
    })
    .transform(({ titulo, subtitulo, enlace, tarjetas }): ServicesContent => ({
      title: titulo,
      lead: subtitulo,
      actionLabel: enlace,
      cards: tarjetas.map(({ icono, titulo: cardTitle, texto, cotizar }) => ({
        icon: icono,
        title: cardTitle,
        description: texto,
        quoteService: cotizar,
      })),
    })),
  safety: z
    .object({ titulo: text, subtitulo: optionalText, pasos: list(z.object({ titulo: text, texto: text }), 1, 8) })
    .transform(({ titulo, subtitulo, pasos }): SafetyContent => ({
      title: titulo,
      lead: subtitulo,
      steps: pasos.map((paso) => ({ title: paso.titulo, description: paso.texto })),
    })),
  solutions: z
    .object({
      titulo: text,
      subtitulo: optionalText,
      cotizaTitulo: text,
      cotizaTexto: text,
      cotizaEnlace: text,
      embarqueTitulo: text,
      embarqueTexto: text,
      embarqueEnlace: text,
      embarqueMensaje: text,
      contactoTitulo: text,
      contactoTexto: text,
      contactoEnlace: text,
      asistenteTitulo: text,
      asistenteTexto: text,
      asistenteEnlace: text,
    })
    .transform((s): SolutionsContent => ({
      title: s.titulo,
      lead: s.subtitulo,
      quoteTitle: s.cotizaTitulo,
      quoteDescription: s.cotizaTexto,
      quoteAction: s.cotizaEnlace,
      shipmentTitle: s.embarqueTitulo,
      shipmentDescription: s.embarqueTexto,
      shipmentAction: s.embarqueEnlace,
      // La app quita el espacio final; la referencia se escribe después del mensaje.
      shipmentMessage: { es: `${s.embarqueMensaje.es} `, en: `${s.embarqueMensaje.en} ` },
      contactTitle: s.contactoTitulo,
      contactDescription: s.contactoTexto,
      contactAction: s.contactoEnlace,
      assistantTitle: s.asistenteTitulo,
      assistantDescription: s.asistenteTexto,
      assistantAction: s.asistenteEnlace,
    })),
  quote: z
    .object({ etiqueta: optionalText, titulo: text, nota: optionalText })
    .transform(({ etiqueta, titulo, nota }): QuoteHeadingContent => ({ eyebrow: etiqueta, title: titulo, configureHint: nota })),
  reviews: z
    .object({ etiqueta: optionalText, titulo: text })
    .transform(({ etiqueta, titulo }): HeadingContent => ({ eyebrow: etiqueta, title: titulo })),
  faq: z
    .object({ etiqueta: optionalText, titulo: text, preguntas: list(z.object({ pregunta: text, respuesta: text }), 1, 20) })
    .transform(({ etiqueta, titulo, preguntas }): FaqContent => ({
      eyebrow: etiqueta,
      title: titulo,
      items: preguntas.map(({ pregunta, respuesta }) => ({ question: pregunta, answer: respuesta })),
    })),
  contact: z
    .object({
      etiqueta: optionalText,
      titulo: text,
      mensaje: optionalText,
      boton: text,
      mensajeWhatsApp: text,
      oficina: text,
      direccion: text,
      horario: optionalText,
      oficinaTitulo: text,
      oficinaTexto: text,
      puente3Titulo: text,
      puente3Texto: text,
      colombiaTitulo: text,
      colombiaTexto: text,
      nota: optionalText,
    })
    .transform((c): ContactContent => ({
      eyebrow: c.etiqueta,
      title: c.titulo,
      lead: c.mensaje,
      whatsApp: c.boton,
      whatsAppMessage: c.mensajeWhatsApp,
      office: c.oficina,
      address: c.direccion,
      hours: c.horario,
      mapsHint: c.nota,
      locations: {
        office: { title: c.oficinaTitulo, description: c.oficinaTexto },
        worldTradeBridge: { title: c.puente3Titulo, description: c.puente3Texto },
        colombiaBridge: { title: c.colombiaTitulo, description: c.colombiaTexto },
      },
    })),
  jobs: z
    .object({
      etiqueta: optionalText,
      titulo: text,
      sinVacantes: text,
      vacantes: list(z.object({ puesto: text, resumen: text, etiquetas: optionalText }), 0, 20),
    })
    .transform(({ etiqueta, titulo, sinVacantes, vacantes }): JobsContent => ({
      eyebrow: etiqueta,
      title: titulo,
      noVacancies: sinVacantes,
      vacancies: vacantes.map(({ puesto, resumen, etiquetas }) => ({ position: puesto, summary: resumen, tags: splitTags(etiquetas) })),
    })),
  footer: z.object({ derechos: text }).transform(({ derechos }): FooterContent => ({ legal: derechos })),
} satisfies Record<keyof SiteContent, z.ZodTypeAny>;

/** Nombre de cada apartado en lo que manda la app. */
const SOURCE_KEYS: Record<keyof SiteContent, string> = {
  home: 'inicio',
  about: 'nosotros',
  services: 'servicio',
  safety: 'seguridad',
  solutions: 'soluciones',
  quote: 'cotiza',
  reviews: 'opiniones',
  faq: 'preguntas',
  contact: 'contacto',
  jobs: 'empleo',
  footer: 'pie',
};

const responseSchema = z.object({ contenido: z.record(z.string(), z.unknown()).nullish() });

const parseSection = <K extends keyof SiteContent>(key: K, raw: unknown): SiteContent[K] => {
  if (raw === undefined) return null;
  const result = schemas[key].safeParse(raw);
  return result.success ? (result.data as SiteContent[K]) : null;
};

/** Valida la respuesta del servidor. Lo que no tiene la forma esperada cuenta como «no publicado». */
export const parseSiteContent = (response: unknown): SiteContent => {
  const result = responseSchema.safeParse(response);
  const published = result.success ? result.data.contenido : null;
  if (!published) return EMPTY_SITE_CONTENT;
  return Object.fromEntries(
    (Object.keys(SOURCE_KEYS) as (keyof SiteContent)[]).map((key) => [key, parseSection(key, published[SOURCE_KEYS[key]])]),
  ) as SiteContent;
};
