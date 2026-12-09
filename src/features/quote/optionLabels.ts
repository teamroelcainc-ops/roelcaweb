import type { BilingualText } from '../../shared/i18n/language';
import type {
  Country,
  CrossingChoice,
  CustomsOffice,
  FreightType,
  LoadType,
  MoveCity,
  OperationType,
  ServiceType,
  TrailerType,
} from './types';

// Lo que dicen los botones del cotizador. (El texto del renglón de la cotización está en serviceLegend.ts.)

export const SERVICE_TYPE_LABELS: Record<ServiceType, BilingualText> = {
  crossing: { es: 'Cruce', en: 'Crossing' },
  freight: { es: 'Flete', en: 'Freight' },
  localMove: { es: 'Movimiento', en: 'Local move' },
  other: { es: 'Otro', en: 'Other' },
};

export const FREIGHT_TYPE_LABELS: Record<FreightType, BilingualText> = {
  direct: { es: 'Directo', en: 'Direct' },
  consolidated: { es: 'Consolidado', en: 'Consolidated' },
};

export const OPERATION_TYPE_LABELS: Record<OperationType, BilingualText> = {
  export: { es: 'Exportación', en: 'Export' },
  import: { es: 'Importación', en: 'Import' },
  domestic: { es: 'Nacional', en: 'Domestic' },
};

export const CUSTOMS_OFFICE_LABELS: Record<CustomsOffice, BilingualText> = {
  laredo240: { es: '240 - Laredo', en: '240 - Laredo' },
  colombia800: { es: '800 - Colombia', en: '800 - Colombia' },
};

export const LOAD_TYPE_LABELS: Record<LoadType, BilingualText> = {
  loaded: { es: 'Cargado', en: 'Loaded' },
  empty: { es: 'Vacío', en: 'Empty' },
  hazmat: { es: 'HAZMAT', en: 'HAZMAT' },
};

/** En un flete consolidado la carga normal se llama «Regular». */
export const REGULAR_LOAD_LABEL: BilingualText = { es: 'Regular', en: 'Regular' };

export const TRAILER_TYPE_LABELS: Record<TrailerType, BilingualText> = {
  dryVan: { es: 'Caja', en: 'Dry van' },
  flatbed: { es: 'Plana', en: 'Flatbed' },
  pickup: { es: 'Nissan', en: 'Pickup (Nissan)' },
  truck35: { es: '3.5 toneladas', en: '3.5-ton truck' },
  other: { es: 'Otro', en: 'Other' },
};

export const CROSSING_CHOICE_LABELS: Record<CrossingChoice, BilingualText> = {
  without: { es: 'Sin cruce', en: 'No crossing' },
  with: { es: 'Con cruce', en: 'With crossing' },
};

export const MOVE_CITY_LABELS: Record<MoveCity, BilingualText> = {
  nuevoLaredo: { es: 'Nuevo Laredo', en: 'Nuevo Laredo' },
  laredoTx: { es: 'Laredo, TX', en: 'Laredo, TX' },
};

export const COUNTRY_LABELS: Record<Country, BilingualText> = {
  mexico: { es: 'México', en: 'Mexico' },
  unitedStates: { es: 'Estados Unidos', en: 'United States' },
};
