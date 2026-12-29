import type { BilingualText, Language } from '../../../shared/i18n/language';
import type { Country, CustomsOffice, LoadType, MoveCity, OperationType, Place, ServiceDraft, TrailerType } from '../types';
import { freightIncludesCrossing, isConsolidatedFreight } from './quoteFlow';

// Arma el renglón que describe un servicio («Cruce de Importación - Caja - Cargada - 240 Laredo - …») y su
// detalle. Es lo que ve el visitante en su cotización y lo que recibe Roelca por correo, así que el
// texto en español es idéntico al de la página actual.

const OPERATION_LABELS: Record<OperationType, BilingualText> = {
  export: { es: 'Exportación', en: 'Export' },
  import: { es: 'Importación', en: 'Import' },
  domestic: { es: 'Nacional', en: 'Domestic' },
};

const TRAILER_LABELS: Record<TrailerType, BilingualText> = {
  dryVan: { es: 'Caja', en: 'Dry van' },
  flatbed: { es: 'Plana', en: 'Flatbed' },
  pickup: { es: 'Nissan', en: 'Pickup (Nissan)' },
  truck35: { es: '3.5 toneladas', en: '3.5-ton truck' },
  other: { es: 'Otro', en: 'Other' },
};

const COUNTRY_LABELS: Record<Country, BilingualText> = {
  mexico: { es: 'México', en: 'Mexico' },
  unitedStates: { es: 'Estados Unidos', en: 'United States' },
};

/** Como se escribe en la cotización (los botones dicen «240 - Laredo»). */
const CUSTOMS_NAMES: Record<CustomsOffice, string> = { laredo240: '240 Laredo', colombia800: '800 Colombia' };

const MOVE_CITY_NAMES: Record<MoveCity, string> = { nuevoLaredo: 'Nuevo Laredo', laredoTx: 'Laredo, TX' };

const ORIGIN: BilingualText = { es: 'Origen', en: 'Origin' };
const DESTINATION: BilingualText = { es: 'Destino', en: 'Destination' };

const routeText = (origin: string, destination: string, language: Language): string =>
  `${origin.trim() || ORIGIN[language]}${language === 'en' ? ' to ' : ' a '}${destination.trim() || DESTINATION[language]}`;

// Pedido de Roelca: en un movimiento, origen y destino son opcionales (pedirlos «puede espantarlos»). Sin
// ninguno de los dos se cotiza con distancia normal, y así lo dice la cotización.
const NORMAL_DISTANCE: BilingualText = { es: 'Distancia Normal', en: 'Normal distance' };

/** Movimiento sin origen ni destino: se cotiza con distancia normal. */
export const isNormalDistanceMove = (draft: ServiceDraft): boolean =>
  draft.serviceType === 'localMove' && !draft.moveOrigin.trim() && !draft.moveDestination.trim();

/** La ruta del movimiento: «Patio a Bodega», solo uno de los dos («Desde Patio» / «Hasta Bodega») o «Distancia Normal». */
const moveRouteText = (origin: string, destination: string, language: Language): string => {
  const from = origin.trim();
  const to = destination.trim();
  if (from && to) return routeText(from, to, language);
  if (from) return `${language === 'en' ? 'From' : 'Desde'} ${from}`;
  if (to) return `${language === 'en' ? 'To' : 'Hasta'} ${to}`;
  return NORMAL_DISTANCE[language];
};

/** «Cruce de Importación» / «Crossing (Import)». */
const serviceName = (draft: ServiceDraft, language: Language): string => {
  if (draft.serviceType === 'localMove') return language === 'en' ? 'Local move' : 'Movimiento';

  const isConsolidated = isConsolidatedFreight(draft);
  const isFreight = draft.serviceType === 'freight';
  const operation = draft.operation ? OPERATION_LABELS[draft.operation][language] : '';

  if (language === 'en') {
    const name = isConsolidated ? 'Consolidated freight' : isFreight ? 'Freight' : 'Crossing';
    return `${name} (${operation})`;
  }

  const name = isConsolidated ? 'Flete Consolidado' : isFreight ? 'Flete' : 'Cruce';
  return draft.operation === 'domestic' ? `${name} Nacional` : `${name} de ${operation}`;
};

const loadText = (load: LoadType | null, draft: ServiceDraft, language: Language): string => {
  if (load === 'hazmat') {
    const unDigits = draft.unNumber.replace(/\D/g, '');
    return unDigits ? `HAZMAT UN${unDigits}` : 'HAZMAT';
  }

  if (isConsolidatedFreight(draft)) return 'Regular';
  if (language === 'en') return load === 'loaded' ? 'Loaded' : 'Empty';

  // En español concuerda con el remolque: «Caja cargada», «Plana vacía».
  const isFeminine = draft.trailer === 'dryVan' || draft.trailer === 'flatbed';
  if (load === 'loaded') return isFeminine ? 'Cargada' : 'Cargado';
  return isFeminine ? 'Vacía' : 'Vacío';
};

/** El renglón del servicio. Se llama con un borrador ya completo (ver getQuoteProgress). */
export const buildServiceLegend = (draft: ServiceDraft, language: Language): string => {
  if (draft.serviceType === 'other') {
    const description = draft.otherDescription.trim() || (language === 'en' ? 'to be described' : 'por describir');
    return `${language === 'en' ? 'Other service: ' : 'Otro servicio: '}${description}`;
  }

  const parts: string[] = [serviceName(draft, language)];

  if (!isConsolidatedFreight(draft) && draft.trailer) {
    const otherTrailer = draft.trailer === 'other' ? draft.otherTrailer.trim() : '';
    parts.push(otherTrailer || TRAILER_LABELS[draft.trailer][language]);
  }

  parts.push(loadText(draft.load, draft, language));

  if (draft.serviceType === 'freight') {
    // La aduana solo va cuando el flete lleva su propio cruce (unidad chica o consolidado); en caja o plana
    // el cruce es otro renglón de la cotización (quoteFlow.draftsToQuote).
    if (freightIncludesCrossing(draft) && draft.customs) parts.push(CUSTOMS_NAMES[draft.customs]);
    parts.push(routeText(draft.origin.city, draft.destination.city, language));
  } else if (draft.serviceType === 'localMove') {
    if (draft.moveCity) parts.push(MOVE_CITY_NAMES[draft.moveCity]);
    parts.push(moveRouteText(draft.moveOrigin, draft.moveDestination, language));
  } else {
    if (draft.customs) parts.push(CUSTOMS_NAMES[draft.customs]);
    parts.push(draft.operation === 'import' ? 'Laredo - Nuevo Laredo' : 'Nuevo Laredo - Laredo');
  }

  return parts.join(' - ');
};

const placeText = (place: Place, language: Language): string => {
  const zipLabel = place.country === 'unitedStates' ? 'ZIP' : 'C.P.';
  return `${place.city.trim()}, ${place.state.trim()}, ${COUNTRY_LABELS[place.country][language]} · ${zipLabel} ${place.zip.trim()}`;
};

/** Detalle bajo el renglón: origen y destino completos (solo fletes) y los comentarios. */
export const buildServiceDetail = (draft: ServiceDraft, language: Language): string => {
  const lines: string[] = [];

  if (draft.serviceType === 'freight') {
    lines.push(`${ORIGIN[language]}: ${placeText(draft.origin, language)}`);
    lines.push(`${DESTINATION[language]}: ${placeText(draft.destination, language)}`);
  }

  const comments = draft.comments.trim();
  if (comments) {
    lines.push(`${language === 'en' ? 'Goods / instructions' : 'Mercancía / instrucciones'}: ${comments}`);
  }

  return lines.join('\n');
};
