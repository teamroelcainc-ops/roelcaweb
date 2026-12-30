import { z } from 'zod';
import type { BilingualText } from '../i18n/language';
import { QUOTE_START_SERVICES } from '../quoteStart/QuoteStartContext';
import type { QuoteStartService } from '../quoteStart/QuoteStartContext';

// Textos que el Admin edita en RoelcApp → Configuración → «Página Web» y publica. Llegan de GET /api/contenido
// (functions/api/contenido.js) con nombres en español: su contrato es el de la app (shared/dominio/paginaWeb.ts).
// Aquí se valida y se pasa al modelo del sitio. Cada apartado se revisa por separado: si falta o no tiene la
// forma esperada, esa sección muestra su texto de siempre. Todo se pinta como texto (nunca HTML).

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

export type SiteContent = {
  /** null: no hay nada publicado (o no llegó) y la sección usa su texto de siempre. */
  services: ServicesContent | null;
};

export const EMPTY_SITE_CONTENT: SiteContent = { services: null };

const MAX_TEXT = 400;

/** Español obligatorio; si el inglés llega vacío, se muestra el español. */
const bilingualSchema = z
  .object({ es: z.string().trim().min(1).max(MAX_TEXT), en: z.string().trim().max(MAX_TEXT) })
  .transform(({ es, en }): BilingualText => ({ es, en: en || es }));

const servicesSchema = z.object({
  titulo: bilingualSchema,
  subtitulo: bilingualSchema,
  enlace: bilingualSchema,
  tarjetas: z
    .array(
      z.object({
        // Un ícono o servicio que esta versión del sitio no conoce no tumba la tarjeta: usa el genérico.
        icono: z.enum(SERVICE_ICONS).catch('caja'),
        titulo: bilingualSchema,
        texto: bilingualSchema,
        cotizar: z.enum(QUOTE_START_SERVICES).catch('other'),
      }),
    )
    .min(1)
    .max(6),
});

const responseSchema = z.object({ contenido: z.object({ servicio: z.unknown().optional() }).nullish() });

const parseServices = (raw: unknown): ServicesContent | null => {
  if (raw === undefined) return null;
  const result = servicesSchema.safeParse(raw);
  if (!result.success) return null;
  const { titulo, subtitulo, enlace, tarjetas } = result.data;
  return {
    title: titulo,
    lead: subtitulo,
    actionLabel: enlace,
    cards: tarjetas.map(({ icono, titulo: cardTitle, texto, cotizar }) => ({
      icon: icono,
      title: cardTitle,
      description: texto,
      quoteService: cotizar,
    })),
  };
};

/** Valida la respuesta del servidor. Lo que no tiene la forma esperada cuenta como «no publicado». */
export const parseSiteContent = (response: unknown): SiteContent => {
  const result = responseSchema.safeParse(response);
  if (!result.success || !result.data.contenido) return EMPTY_SITE_CONTENT;
  return { services: parseServices(result.data.contenido.servicio) };
};
