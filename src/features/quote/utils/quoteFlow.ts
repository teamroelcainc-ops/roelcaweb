import type { ServiceDraft, ServiceType } from '../types';

// Qué preguntas ve el visitante y en qué orden, según el servicio: cada pregunta aparece cuando la anterior
// ya tiene respuesta. El orden es el del nombre del servicio («Cruce de Importación - Caja - Cargada -
// 240 Laredo - …»): operación, remolque, carga, aduana y al final la ruta.

export type QuoteStep =
  'otherDescription' | 'freightType' | 'moveCity' | 'operation' | 'customs' | 'places' | 'movePlaces' | 'load' | 'trailer';

const STEPS_BY_SERVICE: Readonly<Record<ServiceType, readonly QuoteStep[]>> = {
  crossing: ['operation', 'trailer', 'load', 'customs'],
  freight: ['freightType', 'operation', 'trailer', 'load', 'customs', 'places'],
  localMove: ['moveCity', 'movePlaces', 'trailer', 'load'],
  other: ['otherDescription'],
};

export const isConsolidatedFreight = (draft: ServiceDraft): boolean =>
  draft.serviceType === 'freight' && draft.freightType === 'consolidated';

/** Pasos que se saltan: un flete consolidado no pide remolque y uno nacional no pasa por aduana. */
const isStepSkipped = (step: QuoteStep, draft: ServiceDraft): boolean => {
  if (step === 'trailer') return isConsolidatedFreight(draft);
  if (step === 'customs') return draft.serviceType === 'freight' && draft.operation === 'domestic';
  return false;
};

/** ¿El paso ya tiene respuesta? Los pasos de texto (lugares, descripción) no detienen la secuencia. */
const isStepAnswered = (step: QuoteStep, draft: ServiceDraft): boolean => {
  switch (step) {
    case 'freightType':
      return draft.freightType !== null;
    case 'moveCity':
      return draft.moveCity !== null;
    case 'operation':
      return draft.operation !== null;
    case 'customs':
      return draft.customs !== null;
    case 'load':
      return draft.load !== null;
    case 'trailer':
      return draft.trailer !== null;
    case 'otherDescription':
    case 'places':
    case 'movePlaces':
      return true;
  }
};

export type QuoteProgress = {
  visibleSteps: readonly QuoteStep[];
  /** Ya se eligió todo lo necesario: se puede agregar a la cotización. */
  isComplete: boolean;
};

export const getQuoteProgress = (draft: ServiceDraft): QuoteProgress => {
  if (draft.serviceType === null) return { visibleSteps: [], isComplete: false };

  const visibleSteps: QuoteStep[] = [];

  for (const step of STEPS_BY_SERVICE[draft.serviceType]) {
    if (isStepSkipped(step, draft)) continue;
    visibleSteps.push(step);
    if (!isStepAnswered(step, draft)) return { visibleSteps, isComplete: false };
  }

  return { visibleSteps, isComplete: true };
};

/**
 * Quita las opciones que ya no aplican después de un cambio:
 * «Nacional» solo existe en fletes, y un flete consolidado no puede ir «Vacío».
 */
export const normalizeServiceDraft = (draft: ServiceDraft): ServiceDraft => {
  const operation = draft.serviceType !== 'freight' && draft.operation === 'domestic' ? null : draft.operation;
  const load = isConsolidatedFreight(draft) && draft.load === 'empty' ? null : draft.load;

  return operation === draft.operation && load === draft.load ? draft : { ...draft, operation, load };
};
