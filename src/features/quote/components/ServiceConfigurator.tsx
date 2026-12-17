import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import PillGroup from '../../../shared/components/PillGroup';
import { HAZMAT_UN_NUMBERS, findHazmatUnNumber } from '../../../shared/constants/hazmatUnNumbers';
import type { PillOption } from '../../../shared/components/PillGroup';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import {
  CROSSING_CHOICE_LABELS,
  CUSTOMS_OFFICE_LABELS,
  FREIGHT_TYPE_LABELS,
  LOAD_TYPE_LABELS,
  MOVE_CITY_LABELS,
  OPERATION_TYPE_LABELS,
  REGULAR_LOAD_LABEL,
  SERVICE_TYPE_LABELS,
  TRAILER_TYPE_LABELS,
} from '../optionLabels';
import {
  CROSSING_CHOICES,
  CUSTOMS_OFFICES,
  EMPTY_SERVICE_DRAFT,
  FREIGHT_TYPES,
  FREIGHT_UNIT_TYPES,
  MOVE_CITIES,
  SERVICE_TYPES,
  TRAILER_TYPES,
} from '../types';
import type { LoadType, OperationType, QuotedService, ServiceDraft, ServiceType, TrailerType } from '../types';
import { draftsToQuote, getQuoteProgress, isConsolidatedFreight, normalizeServiceDraft } from '../utils/quoteFlow';
import { buildServiceDetail, buildServiceLegend } from '../utils/serviceLegend';
import PlaceFields from './PlaceFields';
import './ServiceConfigurator.css';

type ServiceConfiguratorProps = {
  /** Servicio con el que abre (cuando el visitante llega desde una tarjeta de «Servicio»). */
  initialServiceType?: ServiceType | null;
  onAdd: (service: QuotedService) => void;
};

const TEXT = {
  serviceType: { es: 'Tipo de servicio', en: 'Service type' },
  otherDescription: { es: '¿Qué servicio necesitas?', en: 'What service do you need?' },
  otherDescriptionPlaceholder: { es: 'Descríbelo brevemente', en: 'Describe it briefly' },
  freightType: { es: 'Tipo de flete', en: 'Freight type' },
  moveCity: { es: 'Ciudad', en: 'City' },
  operation: { es: 'Tipo de operación', en: 'Operation type' },
  customs: { es: 'Aduana', en: 'Customs' },
  origin: { es: 'Origen', en: 'Origin' },
  destination: { es: 'Destino', en: 'Destination' },
  yardPlaceholder: { es: 'Bodega o patio', en: 'Warehouse or yard' },
  load: { es: 'Carga', en: 'Load' },
  unNumber: { es: 'Clave UN de la mercancía', en: 'UN number of the goods' },
  unNumberPlaceholder: { es: 'Ej. UN1993', en: 'e.g. UN1993' },
  unNumberHelp: { es: 'UN seguido de 4 dígitos, ej. UN1993', en: 'UN followed by 4 digits, e.g. UN1993' },
  unHazardClass: { es: 'Clase', en: 'Class' },
  unNotListed: {
    es: 'Esta clave no está en nuestra lista: un ejecutivo te confirma si la manejamos.',
    en: 'This UN number is not on our list: an agent will confirm whether we can haul it.',
  },
  trailer: { es: 'Tipo de remolque', en: 'Trailer type' },
  freightUnit: { es: 'Tipo de unidad o remolque', en: 'Unit or trailer type' },
  otherTrailer: { es: '¿Qué tipo de unidad o remolque?', en: 'What type of unit or trailer?' },
  otherTrailerPlaceholder: { es: 'Ej. rabón, thorton', en: 'e.g. straight truck' },
  crossing: { es: '¿Necesitas también el cruce?', en: 'Do you also need the border crossing?' },
  crossingHint: {
    es: 'En caja o plana el flete va sin cruce y el cruce se cotiza aparte. Con cruce, agregamos los dos servicios a tu cotización.',
    en: 'With a dry van or flatbed the freight does not include the crossing; it is quoted separately. With crossing, we add both services to your quote.',
  },
  yourServices: { es: 'Se agregan 2 servicios', en: '2 services will be added' },
  comments: { es: 'Mercancía / Comentarios / Instrucciones', en: 'Goods / Comments / Instructions' },
  commentsPlaceholder: {
    es: 'Ej. tipo de mercancía, volumen, peso, ¿inspección?, maniobras, horarios, etc.',
    en: 'e.g. type of goods, volume, weight, inspection?, loading/unloading, schedules, etc.',
  },
  yourService: { es: 'Tu servicio', en: 'Your service' },
  add: { es: '+ Agregar a la cotización', en: '+ Add to quote' },
} satisfies Record<string, BilingualText>;

const UN_NUMBER_PATTERN = '\\s*([Uu][Nn])?\\s*\\d{4}\\s*';

/** Arma UN servicio: muestra cada pregunta cuando la anterior ya tiene respuesta. */
const ServiceConfigurator = ({ initialServiceType = null, onAdd }: ServiceConfiguratorProps) => {
  const { language, t } = useLanguage();
  const unListId = useId();
  const [draft, setDraft] = useState<ServiceDraft>(() =>
    normalizeServiceDraft({ ...EMPTY_SERVICE_DRAFT, serviceType: initialServiceType }),
  );

  const { visibleSteps, isComplete } = getQuoteProgress(draft);
  const isConsolidated = isConsolidatedFreight(draft);
  const isFreight = draft.serviceType === 'freight';

  // Bajo la clave UN: qué es y su clase si está en la lista de Roelca; si no está, que un ejecutivo la confirma.
  const listedUnNumber = findHazmatUnNumber(draft.unNumber);
  const hasFullUnNumber = draft.unNumber.replace(/\D/g, '').length === 4;
  const listedUnHint = listedUnNumber ? `${listedUnNumber.description} · ${t(TEXT.unHazardClass)} ${listedUnNumber.hazardClass}` : '';
  const unNumberHint = hasFullUnNumber && !listedUnNumber ? t(TEXT.unNotListed) : listedUnHint;

  const toOptions = <Value extends string>(values: readonly Value[], labels: Record<Value, BilingualText>): PillOption<Value>[] =>
    values.map((value) => ({ value, label: t(labels[value]) }));

  // «Nacional» solo existe en fletes; un flete consolidado no va «Vacío» y su carga normal se llama «Regular».
  const operationValues: readonly OperationType[] = isFreight ? ['export', 'import', 'domestic'] : ['export', 'import'];
  // En flete también se puede pedir una unidad chica que cruza con la carga (Nissan, 3.5 t).
  const trailerValues: readonly TrailerType[] = isFreight ? FREIGHT_UNIT_TYPES : TRAILER_TYPES;
  const draftsToAdd = isComplete ? draftsToQuote(draft) : [];
  const legendsToAdd = draftsToAdd.map((item) => buildServiceLegend(item, language));
  const loadOptions: PillOption<LoadType>[] = isConsolidated
    ? [
        { value: 'loaded', label: t(REGULAR_LOAD_LABEL) },
        { value: 'hazmat', label: t(LOAD_TYPE_LABELS.hazmat) },
      ]
    : toOptions(['loaded', 'empty', 'hazmat'], LOAD_TYPE_LABELS);

  const update = (changes: Partial<ServiceDraft>) => {
    setDraft((current) => normalizeServiceDraft({ ...current, ...changes }));
  };

  const addService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isComplete) return;

    // Flete en caja o plana CON cruce: se agregan dos renglones, el cruce y el flete.
    draftsToQuote(draft).forEach((item) => {
      onAdd({
        id: crypto.randomUUID(),
        legend: { es: buildServiceLegend(item, 'es'), en: buildServiceLegend(item, 'en') },
        detail: { es: buildServiceDetail(item, 'es'), en: buildServiceDetail(item, 'en') },
      });
    });
    setDraft(EMPTY_SERVICE_DRAFT);
  };

  return (
    <form className="service-configurator" onSubmit={addService}>
      <PillGroup
        label={t(TEXT.serviceType)}
        onChange={(serviceType) => update({ serviceType })}
        options={toOptions(SERVICE_TYPES, SERVICE_TYPE_LABELS)}
        value={draft.serviceType}
      />

      {/* El orden de las preguntas es el del nombre del servicio: operación, remolque, carga, aduana y ruta
          (quoteFlow.ts). Cada servicio usa solo las suyas; este orden sirve para los tres. */}
      {visibleSteps.includes('otherDescription') && (
        <label className="field">
          {t(TEXT.otherDescription)}
          <input
            onChange={(event) => update({ otherDescription: event.target.value })}
            placeholder={t(TEXT.otherDescriptionPlaceholder)}
            required
            value={draft.otherDescription}
          />
        </label>
      )}

      {visibleSteps.includes('freightType') && (
        <PillGroup
          label={t(TEXT.freightType)}
          onChange={(freightType) => update({ freightType })}
          options={toOptions(FREIGHT_TYPES, FREIGHT_TYPE_LABELS)}
          value={draft.freightType}
        />
      )}

      {visibleSteps.includes('moveCity') && (
        <PillGroup
          label={t(TEXT.moveCity)}
          onChange={(moveCity) => update({ moveCity })}
          options={toOptions(MOVE_CITIES, MOVE_CITY_LABELS)}
          value={draft.moveCity}
        />
      )}

      {visibleSteps.includes('movePlaces') && (
        <div className="form-row">
          <label className="field">
            {t(TEXT.origin)}
            <input
              onChange={(event) => update({ moveOrigin: event.target.value })}
              placeholder={t(TEXT.yardPlaceholder)}
              required
              value={draft.moveOrigin}
            />
          </label>
          <label className="field">
            {t(TEXT.destination)}
            <input
              onChange={(event) => update({ moveDestination: event.target.value })}
              placeholder={t(TEXT.yardPlaceholder)}
              required
              value={draft.moveDestination}
            />
          </label>
        </div>
      )}

      {visibleSteps.includes('operation') && (
        <PillGroup
          label={t(TEXT.operation)}
          onChange={(operation) => update({ operation })}
          options={toOptions(operationValues, OPERATION_TYPE_LABELS)}
          value={draft.operation}
        />
      )}

      {visibleSteps.includes('trailer') && (
        <>
          <PillGroup
            label={t(isFreight ? TEXT.freightUnit : TEXT.trailer)}
            onChange={(trailer) => update({ trailer })}
            options={toOptions(trailerValues, TRAILER_TYPE_LABELS)}
            value={draft.trailer}
          />
          {draft.trailer === 'other' && (
            <label className="field">
              {t(TEXT.otherTrailer)}
              <input
                onChange={(event) => update({ otherTrailer: event.target.value })}
                placeholder={t(TEXT.otherTrailerPlaceholder)}
                required
                value={draft.otherTrailer}
              />
            </label>
          )}
        </>
      )}

      {visibleSteps.includes('load') && (
        <>
          <PillGroup label={t(TEXT.load)} onChange={(load) => update({ load })} options={loadOptions} value={draft.load} />
          {draft.load === 'hazmat' && (
            <label className="field">
              {t(TEXT.unNumber)}
              <input
                onChange={(event) => update({ unNumber: event.target.value })}
                pattern={UN_NUMBER_PATTERN}
                placeholder={t(TEXT.unNumberPlaceholder)}
                required
                list={unListId}
                title={t(TEXT.unNumberHelp)}
                value={draft.unNumber}
              />
              <datalist id={unListId}>
                {HAZMAT_UN_NUMBERS.map((entry) => (
                  <option key={entry.code} value={entry.code}>
                    {`${entry.description} · ${t(TEXT.unHazardClass)} ${entry.hazardClass}`}
                  </option>
                ))}
              </datalist>
              {unNumberHint && <span className="service-configurator__un-hint">{unNumberHint}</span>}
            </label>
          )}
        </>
      )}

      {visibleSteps.includes('crossing') && (
        <>
          <PillGroup
            label={t(TEXT.crossing)}
            onChange={(crossing) => update({ crossing })}
            options={toOptions(CROSSING_CHOICES, CROSSING_CHOICE_LABELS)}
            value={draft.crossing}
          />
          <p className="service-configurator__hint">{t(TEXT.crossingHint)}</p>
        </>
      )}

      {visibleSteps.includes('customs') && (
        <PillGroup
          label={t(TEXT.customs)}
          onChange={(customs) => update({ customs })}
          options={toOptions(CUSTOMS_OFFICES, CUSTOMS_OFFICE_LABELS)}
          value={draft.customs}
        />
      )}

      {visibleSteps.includes('places') && (
        <>
          <PlaceFields legend={t(TEXT.origin)} onChange={(origin) => update({ origin })} place={draft.origin} />
          <PlaceFields legend={t(TEXT.destination)} onChange={(destination) => update({ destination })} place={draft.destination} />
        </>
      )}

      {isComplete && (
        <>
          <label className="field">
            {t(TEXT.comments)}
            <textarea
              onChange={(event) => update({ comments: event.target.value })}
              placeholder={t(TEXT.commentsPlaceholder)}
              rows={3}
              value={draft.comments}
            />
          </label>

          <div aria-live="polite" className="service-configurator__summary">
            <p className="service-configurator__summary-label">{t(legendsToAdd.length > 1 ? TEXT.yourServices : TEXT.yourService)}</p>
            <ol className="service-configurator__legends">
              {legendsToAdd.map((legend) => (
                <li className="service-configurator__legend" key={legend}>
                  {legend}
                </li>
              ))}
            </ol>
          </div>

          <button className="button button--ghost service-configurator__add" type="submit">
            {t(TEXT.add)}
          </button>
        </>
      )}
    </form>
  );
};

export default ServiceConfigurator;
