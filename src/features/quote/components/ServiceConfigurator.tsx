import { useState } from 'react';
import type { FormEvent } from 'react';
import PillGroup from '../../../shared/components/PillGroup';
import type { PillOption } from '../../../shared/components/PillGroup';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import {
  CUSTOMS_OFFICE_LABELS,
  FREIGHT_TYPE_LABELS,
  LOAD_TYPE_LABELS,
  MOVE_CITY_LABELS,
  OPERATION_TYPE_LABELS,
  REGULAR_LOAD_LABEL,
  SERVICE_TYPE_LABELS,
  TRAILER_TYPE_LABELS,
} from '../optionLabels';
import { CUSTOMS_OFFICES, EMPTY_SERVICE_DRAFT, FREIGHT_TYPES, MOVE_CITIES, SERVICE_TYPES, TRAILER_TYPES } from '../types';
import type { LoadType, OperationType, QuotedService, ServiceDraft, ServiceType } from '../types';
import { getQuoteProgress, isConsolidatedFreight, normalizeServiceDraft } from '../utils/quoteFlow';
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
  unNumberPlaceholder: { es: 'Ej. UN1203', en: 'e.g. UN1203' },
  unNumberHelp: { es: 'UN seguido de 4 dígitos, ej. UN1203', en: 'UN followed by 4 digits, e.g. UN1203' },
  trailer: { es: 'Tipo de remolque', en: 'Trailer type' },
  otherTrailer: { es: '¿Qué tipo de unidad o remolque?', en: 'What type of unit or trailer?' },
  otherTrailerPlaceholder: { es: 'Ej. Nissan, 3.5 ton, rabón, thorton', en: 'e.g. pickup, 3.5 ton, straight truck' },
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
  const [draft, setDraft] = useState<ServiceDraft>(() =>
    normalizeServiceDraft({ ...EMPTY_SERVICE_DRAFT, serviceType: initialServiceType }),
  );

  const { visibleSteps, isComplete } = getQuoteProgress(draft);
  const isConsolidated = isConsolidatedFreight(draft);
  const isFreight = draft.serviceType === 'freight';

  const toOptions = <Value extends string>(values: readonly Value[], labels: Record<Value, BilingualText>): PillOption<Value>[] =>
    values.map((value) => ({ value, label: t(labels[value]) }));

  // «Nacional» solo existe en fletes; un flete consolidado no va «Vacío» y su carga normal se llama «Regular».
  const operationValues: readonly OperationType[] = isFreight ? ['export', 'import', 'domestic'] : ['export', 'import'];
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

    onAdd({
      id: crypto.randomUUID(),
      legend: { es: buildServiceLegend(draft, 'es'), en: buildServiceLegend(draft, 'en') },
      detail: { es: buildServiceDetail(draft, 'es'), en: buildServiceDetail(draft, 'en') },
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
            label={t(TEXT.trailer)}
            onChange={(trailer) => update({ trailer })}
            options={toOptions(TRAILER_TYPES, TRAILER_TYPE_LABELS)}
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
                title={t(TEXT.unNumberHelp)}
                value={draft.unNumber}
              />
            </label>
          )}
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

          <div className="service-configurator__summary">
            <p className="service-configurator__summary-label">{t(TEXT.yourService)}</p>
            <p aria-live="polite" className="service-configurator__legend">
              {buildServiceLegend(draft, language)}
            </p>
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
