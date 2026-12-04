import { TRACKING_URL } from '../../../shared/constants/site';
import { readTrackingResponse } from '../trackingSchema';
import type { TrackingRequest, TrackingResult } from '../trackingSchema';

/**
 * Pregunta a RoelcApp en qué estatus va el servicio. Nunca lanza: si no hay red o la respuesta no se
 * entiende, devuelve `failed` para que el formulario ofrezca intentar de nuevo o escribir por WhatsApp.
 */
export const lookUpShipment = async (request: TrackingRequest): Promise<TrackingResult> => {
  try {
    const response = await fetch(TRACKING_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Protocolo de las funciones «callable» de Firebase: los datos van dentro de `data`.
      body: JSON.stringify({ data: { referencia: request.reference, comprobante: request.checkCode } }),
    });
    const body: unknown = await response.json();
    return readTrackingResponse(body);
  } catch {
    return { kind: 'failed' };
  }
};
