import { z } from 'zod';
import type { BilingualText } from '../i18n/language';

// Datos en vivo de GET /api/datos (functions/api/datos.js): clima de Nuevo Laredo, tipo de cambio del DOF
// y espera en los puentes de carga. La respuesta llega con nombres en español (su contrato); aquí se
// valida y se pasa al modelo del sitio. Cada parte puede faltar: el servidor la manda en null si su
// fuente no respondió.

const liveDataResponseSchema = z.object({
  clima: z
    .object({
      temp: z.number().nullish(),
      desc: z.string().nullish(),
      alerta: z.object({ es: z.string(), en: z.string() }).nullish(),
    })
    .nullish(),
  dof: z.object({ valor: z.number().positive() }).nullish(),
  puentes: z.array(z.object({ nombre: z.string(), min: z.number().nonnegative() })).nullish(),
});

export type LiveData = {
  weather: { temperatureCelsius: number; description: BilingualText | null; alert: BilingualText | null } | null;
  /** Pesos por dólar, tipo de cambio publicado en el DOF. */
  exchangeRate: number | null;
  bridgeWaits: readonly { name: string; minutes: number }[];
};

export const EMPTY_LIVE_DATA: LiveData = { weather: null, exchangeRate: null, bridgeWaits: [] };

/** El servidor describe el clima en español; estas son las descripciones que puede mandar. */
const WEATHER_DESCRIPTIONS: Readonly<Record<string, BilingualText>> = {
  Despejado: { es: 'Despejado', en: 'Clear' },
  'Parcialmente nublado': { es: 'Parcialmente nublado', en: 'Partly cloudy' },
  Nublado: { es: 'Nublado', en: 'Cloudy' },
  Niebla: { es: 'Niebla', en: 'Fog' },
  Llovizna: { es: 'Llovizna', en: 'Drizzle' },
  Lluvia: { es: 'Lluvia', en: 'Rain' },
  Tormenta: { es: 'Tormenta', en: 'Thunderstorm' },
};

/** Una descripción desconocida se muestra tal cual en los dos idiomas; vacía, no se muestra. */
const toWeatherDescription = (description: string | null | undefined): BilingualText | null => {
  if (!description) return null;
  return WEATHER_DESCRIPTIONS[description] ?? { es: description, en: description };
};

/** Valida la respuesta del servidor. Una respuesta que no tiene la forma esperada cuenta como «sin datos». */
export const parseLiveData = (response: unknown): LiveData => {
  const result = liveDataResponseSchema.safeParse(response);
  if (!result.success) return EMPTY_LIVE_DATA;

  const { clima, dof, puentes } = result.data;
  const temperature = clima?.temp;

  return {
    weather:
      typeof temperature === 'number'
        ? { temperatureCelsius: temperature, description: toWeatherDescription(clima?.desc), alert: clima?.alerta ?? null }
        : null,
    exchangeRate: dof?.valor ?? null,
    bridgeWaits: (puentes ?? []).map((bridge) => ({ name: bridge.nombre, minutes: bridge.min })),
  };
};
