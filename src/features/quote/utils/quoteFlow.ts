import { EMPTY_SERVICE_DRAFT } from '../types';
import type { ServiceDraft, ServiceType, TrailerType } from '../types';

// Qué preguntas ve el visitante y en qué orden, según el servicio: cada pregunta aparece cuando la anterior
// ya tiene respuesta. El orden es el del nombre del servicio («Cruce de Importación - Caja - Cargada -
// 240 Laredo - …»): operación, remolque, carga, aduana y al final la ruta.
//
// Fletes y cruce (regla de Roelca): el flete por lo general va SIN cruce. En caja o plana el cruce se cotiza
// aparte; si el visitante lo pide, la cotización lleva dos servicios: el cruce y el flete. Una unidad chica
// (Nissan, 3.5 toneladas u otra) y el flete consolidado sí incluyen el cruce, y por eso piden la aduana.

export type QuoteStep =
  'otherDescription' | 'freightType' | 'moveCity' | 'operation' | 'crossing' | 'customs' | 'places' | 'movePlaces' | 'load' | 'trailer';

const STEPS_BY_SERVICE: Readonly<Record<ServiceType, readonly QuoteStep[]>> = {
  crossing: ['operation', 'trailer', 'load', 'customs'],
  freight: ['freightType', 'operation', 'trailer', 'load', 'crossing', 'customs', 'places'],
  localMove: ['moveCity', 'movePlaces', 'trailer', 'load'],
  other: ['otherDescription'],
};

/** Remolques cuyo cruce se cotiza aparte del flete. */
const SEPARATE_CROSSING_TRAILERS: readonly TrailerType[] = ['dryVan', 'flatbed'];
/** Unidades que solo existen en el flete directo. */
const FREIGHT_ONLY_UNITS: readonly TrailerType[] = ['pickup', 'truck35'];

export const isConsolidatedFreight = (draft: ServiceDraft): boolean =>
  draft.serviceType === 'freight' && draft.freightType === 'consolidated';

const crossesTheBorder = (draft: ServiceDraft): boolean => draft.operation === 'import' || draft.operation === 'export';

/** Flete directo en caja o plana de importación / exportación: se pregunta si también quiere el cruce. */
export const asksForCrossing = (draft: ServiceDraft): boolean =>
  draft.serviceType === 'freight' &&
  draft.freightType === 'direct' &&
  crossesTheBorder(draft) &&
  draft.trailer !== null &&
  SEPARATE_CROSSING_TRAILERS.includes(draft.trailer);

/** El flete lleva su propio cruce: consolidado, o unidad chica (Nissan, 3.5 t, otra), de importación / exportación. */
export const freightIncludesCrossing = (draft: ServiceDraft): boolean =>
  draft.serviceType === 'freight' &&
  crossesTheBorder(draft) &&
  (isConsolidatedFreight(draft) || (draft.trailer !== null && !SEPARATE_CROSSING_TRAILERS.includes(draft.trailer)));

/** Pidió el flete con cruce en caja o plana: se cotizan dos servicios. */
export const addsSeparateCrossing = (draft: ServiceDraft): boolean => asksForCrossing(draft) && draft.crossing === 'with';

/** ¿Hace falta elegir aduana? */
const needsCustoms = (draft: ServiceDraft): boolean => {
  if (draft.serviceType === 'crossing') return true;
  if (draft.serviceType === 'freight') return freightIncludesCrossing(draft) || addsSeparateCrossing(draft);
  return false;
};

/** Pasos que se saltan: un consolidado no pide remolque, y la aduana solo va si hay cruce. */
const isStepSkipped = (step: QuoteStep, draft: ServiceDraft): boolean => {
  if (step === 'trailer') return isConsolidatedFreight(draft);
  if (step === 'crossing') return !asksForCrossing(draft);
  if (step === 'customs') return !needsCustoms(draft);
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
    case 'crossing':
      return draft.crossing !== null;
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
 * Quita las opciones que ya no aplican después de un cambio: «Nacional», Nissan y 3.5 t solo existen en
 * fletes; un consolidado no puede ir «Vacío»; la pregunta del cruce y la aduana solo quedan si aplican.
 */
export const normalizeServiceDraft = (draft: ServiceDraft): ServiceDraft => {
  const isFreight = draft.serviceType === 'freight';
  const operation = !isFreight && draft.operation === 'domestic' ? null : draft.operation;
  const load = isConsolidatedFreight(draft) && draft.load === 'empty' ? null : draft.load;
  const trailer = !isFreight && draft.trailer !== null && FREIGHT_ONLY_UNITS.includes(draft.trailer) ? null : draft.trailer;

  const base = { ...draft, operation, load, trailer };
  const crossing = asksForCrossing(base) ? draft.crossing : null;
  const customs = needsCustoms({ ...base, crossing }) ? draft.customs : null;

  const unchanged =
    operation === draft.operation &&
    load === draft.load &&
    trailer === draft.trailer &&
    crossing === draft.crossing &&
    customs === draft.customs;
  return unchanged ? draft : { ...base, crossing, customs };
};

/**
 * Los servicios que se agregan a la cotización con este borrador: uno, o dos si pidió el flete en caja o
 * plana CON cruce (primero el cruce y luego el flete, sin aduana porque el cruce ya la lleva).
 */
export const draftsToQuote = (draft: ServiceDraft): ServiceDraft[] => {
  if (!addsSeparateCrossing(draft)) return [draft];
  const crossing: ServiceDraft = {
    ...EMPTY_SERVICE_DRAFT,
    serviceType: 'crossing',
    operation: draft.operation,
    trailer: draft.trailer,
    otherTrailer: draft.otherTrailer,
    load: draft.load,
    unNumber: draft.unNumber,
    customs: draft.customs,
  };
  return [crossing, { ...draft, customs: null }];
};
