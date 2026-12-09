// Tipos y opciones del cotizador. Los valores son identificadores en inglés; lo que ve el visitante (y lo
// que llega en el correo a Roelca) sale de las etiquetas de serviceLegend.ts.

export const SERVICE_TYPES = ['crossing', 'freight', 'localMove', 'other'] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export const FREIGHT_TYPES = ['direct', 'consolidated'] as const;
export type FreightType = (typeof FREIGHT_TYPES)[number];

export const OPERATION_TYPES = ['export', 'import', 'domestic'] as const;
export type OperationType = (typeof OPERATION_TYPES)[number];

export const CUSTOMS_OFFICES = ['laredo240', 'colombia800'] as const;
export type CustomsOffice = (typeof CUSTOMS_OFFICES)[number];

export const LOAD_TYPES = ['loaded', 'empty', 'hazmat'] as const;
export type LoadType = (typeof LOAD_TYPES)[number];

export const TRAILER_TYPES = ['dryVan', 'flatbed', 'other'] as const;
/** Un flete directo también puede ir en una unidad chica que cruza con la carga (Nissan, 3.5 toneladas). */
export const FREIGHT_UNIT_TYPES = ['dryVan', 'flatbed', 'pickup', 'truck35', 'other'] as const;
export type TrailerType = (typeof FREIGHT_UNIT_TYPES)[number];

/** Flete en caja o plana de importación / exportación: el cruce se cotiza aparte, si el visitante lo pide. */
export const CROSSING_CHOICES = ['without', 'with'] as const;
export type CrossingChoice = (typeof CROSSING_CHOICES)[number];

export const MOVE_CITIES = ['nuevoLaredo', 'laredoTx'] as const;
export type MoveCity = (typeof MOVE_CITIES)[number];

export const COUNTRIES = ['mexico', 'unitedStates'] as const;
export type Country = (typeof COUNTRIES)[number];

/** Origen o destino de un flete. */
export type Place = {
  country: Country;
  zip: string;
  state: string;
  city: string;
};

/** Un servicio mientras el visitante lo va armando. `null` = todavía no elige esa opción. */
export type ServiceDraft = {
  serviceType: ServiceType | null;
  freightType: FreightType | null;
  operation: OperationType | null;
  customs: CustomsOffice | null;
  load: LoadType | null;
  trailer: TrailerType | null;
  /** Solo flete en caja o plana de importación / exportación: ¿agrega también el cruce? */
  crossing: CrossingChoice | null;
  moveCity: MoveCity | null;
  /** «Otro» servicio: qué necesita. */
  otherDescription: string;
  /** Remolque «Otro»: qué unidad. */
  otherTrailer: string;
  /** Clave UN de la mercancía (solo HAZMAT). */
  unNumber: string;
  moveOrigin: string;
  moveDestination: string;
  origin: Place;
  destination: Place;
  comments: string;
};

export const EMPTY_PLACE: Place = { country: 'mexico', zip: '', state: '', city: '' };

export const EMPTY_SERVICE_DRAFT: ServiceDraft = {
  serviceType: null,
  freightType: null,
  operation: null,
  customs: null,
  load: null,
  trailer: null,
  crossing: null,
  moveCity: null,
  otherDescription: '',
  otherTrailer: '',
  unNumber: '',
  moveOrigin: '',
  moveDestination: '',
  origin: EMPTY_PLACE,
  destination: EMPTY_PLACE,
  comments: '',
};

/** Un servicio ya agregado a la cotización: su renglón y su detalle, en los dos idiomas. */
export type QuotedService = {
  id: string;
  legend: { es: string; en: string };
  detail: { es: string; en: string };
};
