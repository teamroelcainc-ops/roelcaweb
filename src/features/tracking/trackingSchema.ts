import { z } from 'zod';
import type { Language } from '../../shared/i18n/language';

// Cuenta Espejo: el cliente escribe la referencia de su servicio y el número de caja, y ve en qué estatus va.
// La consulta la responde RoelcApp (función `consultarReferencia`). La referencia sola no basta porque es
// consecutiva: sin el número de caja cualquiera podría ver todos los servicios. Si el servicio no lleva caja,
// sirve la referencia del cliente.

/** Los mensajes son claves: el formulario las traduce al idioma activo. */
export const trackingSchema = z.object({
  reference: z.string().trim().min(4, 'referenceRequired').max(30, 'tooLong'),
  checkCode: z.string().trim().min(2, 'checkCodeRequired').max(40, 'tooLong'),
});

export type TrackingRequest = z.infer<typeof trackingSchema>;

export const EMPTY_TRACKING_REQUEST: TrackingRequest = { reference: '', checkCode: '' };

export const SHIPMENT_STAGES = ['enProceso', 'completada', 'cancelada'] as const;
export type ShipmentStage = (typeof SHIPMENT_STAGES)[number];

/** Respuesta de RoelcApp (sus nombres de campo están en español). */
const consultaSchema = z.object({
  referencia: z.string(),
  estatus: z.string(),
  etapa: z.enum(SHIPMENT_STAGES),
  servicio: z.string(),
  fechaServicio: z.string(),
  origen: z.string(),
  destino: z.string(),
  actualizadoEn: z.string(),
  movimientos: z.array(z.object({ estatus: z.string(), fechaHora: z.string() })),
});

export type Shipment = {
  reference: string;
  status: string;
  stage: ShipmentStage;
  service: string;
  serviceDate: string;
  origin: string;
  destination: string;
  updatedAt: string;
  steps: { status: string; time: string }[];
};

export type TrackingResult =
  { kind: 'found'; shipment: Shipment } | { kind: 'notFound' } | { kind: 'tooMany' } | { kind: 'unavailable' } | { kind: 'failed' };

/** Código de error de una función de Firebase (protocolo «callable») → lo que se le dice al cliente. */
const RESULT_BY_ERROR: Readonly<Record<string, TrackingResult>> = {
  NOT_FOUND: { kind: 'notFound' },
  INVALID_ARGUMENT: { kind: 'notFound' },
  RESOURCE_EXHAUSTED: { kind: 'tooMany' },
  UNAVAILABLE: { kind: 'unavailable' },
};

const errorStatusOf = (body: unknown): string => {
  if (typeof body !== 'object' || body === null || !('error' in body)) return '';
  const { error } = body;
  if (typeof error !== 'object' || error === null || !('status' in error)) return '';
  return typeof error.status === 'string' ? error.status : '';
};

/** Lee la respuesta de la función: `{ result }` si encontró el servicio, `{ error: { status } }` si no. */
export const readTrackingResponse = (body: unknown): TrackingResult => {
  if (typeof body === 'object' && body !== null && 'result' in body) {
    const parsed = consultaSchema.safeParse(body.result);
    if (!parsed.success) return { kind: 'failed' };
    const consulta = parsed.data;
    return {
      kind: 'found',
      shipment: {
        reference: consulta.referencia,
        status: consulta.estatus,
        stage: consulta.etapa,
        service: consulta.servicio,
        serviceDate: consulta.fechaServicio,
        origin: consulta.origen,
        destination: consulta.destino,
        updatedAt: consulta.actualizadoEn,
        steps: consulta.movimientos.map((step) => ({ status: step.estatus, time: step.fechaHora })),
      },
    };
  }

  return RESULT_BY_ERROR[errorStatusOf(body)] ?? { kind: 'failed' };
};

const LOCALES: Record<Language, string> = { es: 'es-MX', en: 'en-US' };
/** Nuevo Laredo. */
const ROELCA_TIME_ZONE = 'America/Matamoros';
const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::\d{2})?)?$/;

/**
 * Fecha y hora para mostrar. RoelcApp guarda dos tipos de valor: la hora capturada del estatus, sin zona
 * («2026-12-02T11:02», ya es hora de Nuevo Laredo), y el instante del registro («…T17:10:00.000Z»).
 */
export const formatTrackingTime = (value: string, language: Language): string => {
  const local = LOCAL_DATE_TIME.exec(value);

  if (local) {
    const [, year, month, day, hour, minute] = local;
    const hasTime = hour !== undefined && minute !== undefined;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour ?? 0), Number(minute ?? 0)));
    return new Intl.DateTimeFormat(LOCALES[language], {
      dateStyle: 'medium',
      ...(hasTime ? { timeStyle: 'short' } : {}),
      timeZone: 'UTC',
    }).format(date);
  }

  const instant = Date.parse(value);
  if (!Number.isFinite(instant)) return '';

  return new Intl.DateTimeFormat(LOCALES[language], { dateStyle: 'medium', timeStyle: 'short', timeZone: ROELCA_TIME_ZONE }).format(
    instant,
  );
};
