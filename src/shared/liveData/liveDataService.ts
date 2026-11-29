import { API_ROUTES } from '../constants/site';
import { parseLiveData } from './liveDataSchema';
import type { LiveData } from './liveDataSchema';

/** Clima, tipo de cambio y espera en puentes. El servidor los guarda en caché 10 minutos. */
export const fetchLiveData = async (signal: AbortSignal): Promise<LiveData> => {
  const response = await fetch(API_ROUTES.liveData, { signal });

  if (!response.ok) {
    throw new Error(`Los datos en vivo no respondieron (HTTP ${response.status}).`);
  }

  const body: unknown = await response.json();
  return parseLiveData(body);
};
