import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { buildWhatsAppUrl } from '../../../shared/utils/buildWhatsAppUrl';
import { lookUpShipment } from '../services/trackingService';
import { EMPTY_TRACKING_REQUEST, formatTrackingTime, trackingSchema } from '../trackingSchema';
import type { Shipment, ShipmentStage, TrackingRequest, TrackingResult } from '../trackingSchema';
import './TrackingForm.css';

const TEXT = {
  intro: {
    es: 'Escribe la referencia de tu servicio y el número de caja para ver en qué estatus va.',
    en: 'Enter your shipment reference and trailer number to see its current status.',
  },
  reference: { es: 'Referencia del servicio', en: 'Shipment reference' },
  checkCode: { es: 'Número de caja (remolque)', en: 'Trailer number' },
  checkCodeHint: {
    es: 'Si tu servicio no lleva caja, escribe tu referencia de cliente.',
    en: 'If your shipment has no trailer, enter your customer reference.',
  },
  submit: { es: 'Consultar', en: 'Check status' },
  submitting: { es: 'Consultando…', en: 'Checking…' },
  notFound: {
    es: 'No encontramos un servicio con esa referencia y ese número de caja. Revisa los datos e intenta de nuevo.',
    en: 'We could not find a shipment with that reference and trailer number. Check the details and try again.',
  },
  tooMany: {
    es: 'Hiciste muchas consultas seguidas. Espera unos minutos e intenta de nuevo.',
    en: 'Too many lookups in a row. Wait a few minutes and try again.',
  },
  unavailable: {
    es: 'La consulta en línea no está disponible por ahora. Escríbenos por WhatsApp y te decimos cómo va tu servicio.',
    en: 'Online tracking is not available right now. Message us on WhatsApp and we will tell you how your shipment is doing.',
  },
  failed: {
    es: 'No pudimos hacer la consulta. Intenta de nuevo o escríbenos por WhatsApp.',
    en: 'We could not check your shipment. Try again or message us on WhatsApp.',
  },
  whatsapp: { es: 'Preguntar por WhatsApp', en: 'Ask on WhatsApp' },
  whatsappMessage: {
    es: 'Hola Roelca, quiero consultar mi embarque. Referencia: ',
    en: 'Hi Roelca, I would like to check my shipment. Reference: ',
  },
  updated: { es: 'Actualizado', en: 'Updated' },
  serviceDate: { es: 'Fecha de servicio', en: 'Service date' },
  history: { es: 'Historial del servicio', en: 'Shipment history' },
  noHistory: { es: 'Aún no hay movimientos registrados.', en: 'No updates recorded yet.' },
  another: { es: 'Consultar otra referencia', en: 'Check another reference' },
} satisfies Record<string, BilingualText>;

const STAGE_TEXT: Record<ShipmentStage, BilingualText> = {
  enProceso: { es: 'En proceso', en: 'In progress' },
  completada: { es: 'Completado', en: 'Completed' },
  cancelada: { es: 'Cancelado', en: 'Canceled' },
};

const STAGE_CLASS: Record<ShipmentStage, string> = {
  enProceso: 'tracking-status__stage--active',
  completada: 'tracking-status__stage--done',
  cancelada: 'tracking-status__stage--canceled',
};

/** Texto de cada clave de error de trackingSchema. */
const ERROR_MESSAGES: Record<string, BilingualText> = {
  referenceRequired: { es: 'Escribe la referencia, por ejemplo TR-123456-001.', en: 'Enter the reference, for example TR-123456-001.' },
  checkCodeRequired: { es: 'Escribe el número de caja.', en: 'Enter the trailer number.' },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
};

type ProblemKind = Exclude<TrackingResult['kind'], 'found'>;

const PROBLEM_TEXT: Record<ProblemKind, BilingualText> = {
  notFound: TEXT.notFound,
  tooMany: TEXT.tooMany,
  unavailable: TEXT.unavailable,
  failed: TEXT.failed,
};

/** Cuándo conviene ofrecer WhatsApp: cuando el problema no se arregla corrigiendo los datos. */
const OFFERS_WHATSAPP: Record<ProblemKind, boolean> = { notFound: false, tooMany: false, unavailable: true, failed: true };

type ShipmentStatusProps = {
  shipment: Shipment;
  onCheckAnother: () => void;
};

const ShipmentStatus = ({ shipment, onCheckAnother }: ShipmentStatusProps) => {
  const { language, t } = useLanguage();
  const updatedAt = formatTrackingTime(shipment.updatedAt, language);
  const serviceDate = formatTrackingTime(shipment.serviceDate, language);
  const route = [shipment.origin, shipment.destination].filter(Boolean).join(' → ');
  const isActive = shipment.stage === 'enProceso';
  const lastStepIndex = shipment.steps.length - 1;

  return (
    <section className="tracking-status" aria-live="polite">
      <header className="tracking-status__header">
        <b className="tracking-status__reference">{shipment.reference}</b>
        <span className={`tracking-status__stage ${STAGE_CLASS[shipment.stage]}`}>{t(STAGE_TEXT[shipment.stage])}</span>
      </header>

      <p className="tracking-status__current">{shipment.status}</p>

      <dl className="tracking-status__details">
        {shipment.service && (
          <div>
            <dt className="tracking-status__label">{shipment.service}</dt>
            <dd className="tracking-status__value">{route}</dd>
          </div>
        )}
        {serviceDate && (
          <div>
            <dt className="tracking-status__label">{t(TEXT.serviceDate)}</dt>
            <dd className="tracking-status__value">{serviceDate}</dd>
          </div>
        )}
        {updatedAt && (
          <div>
            <dt className="tracking-status__label">{t(TEXT.updated)}</dt>
            <dd className="tracking-status__value">{updatedAt}</dd>
          </div>
        )}
      </dl>

      <h3 className="tracking-status__history-title">{t(TEXT.history)}</h3>
      {shipment.steps.length === 0 ? (
        <p className="tracking-status__empty">{t(TEXT.noHistory)}</p>
      ) : (
        <ol className="tracking-status__steps">
          {shipment.steps.map((step, index) => (
            <li
              className={`tracking-status__step${isActive && index === lastStepIndex ? ' tracking-status__step--current' : ''}`}
              key={`${step.status}-${step.time}`}
            >
              <span aria-hidden="true" className="tracking-status__dot" />
              <span className="tracking-status__step-name">{step.status}</span>
              <span className="tracking-status__step-time">{formatTrackingTime(step.time, language)}</span>
            </li>
          ))}
        </ol>
      )}

      <button className="button tracking-status__again" onClick={onCheckAnother} type="button">
        {t(TEXT.another)}
      </button>
    </section>
  );
};

const TrackingForm = () => {
  const { t } = useLanguage();
  const [result, setResult] = useState<TrackingResult | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<TrackingRequest>({ resolver: zodResolver(trackingSchema), defaultValues: EMPTY_TRACKING_REQUEST });

  const { errorProps, renderError } = useFieldErrors(errors, ERROR_MESSAGES);

  const lookUp = async (request: TrackingRequest) => {
    setResult(null);
    setResult(await lookUpShipment(request));
  };

  if (result?.kind === 'found') {
    return <ShipmentStatus onCheckAnother={() => setResult(null)} shipment={result.shipment} />;
  }

  const problem = result ? result.kind : null;
  const whatsAppUrl = buildWhatsAppUrl(`${t(TEXT.whatsappMessage)}${getValues('reference')}`);

  return (
    <form className="tracking-form" noValidate onSubmit={handleSubmit(lookUp)}>
      <p className="tracking-form__intro">{t(TEXT.intro)}</p>
      <fieldset className="tracking-form__group" disabled={isSubmitting}>
        <div className="form-row">
          <label className="field field--on-light">
            {t(TEXT.reference)}
            <input autoCapitalize="characters" placeholder="TR-123456-001" {...errorProps('reference')} {...register('reference')} />
            {renderError('reference')}
          </label>

          <label className="field field--on-light">
            {t(TEXT.checkCode)}
            <input autoCapitalize="characters" placeholder="53210" {...errorProps('checkCode')} {...register('checkCode')} />
            <span className="tracking-form__hint">{t(TEXT.checkCodeHint)}</span>
            {renderError('checkCode')}
          </label>
        </div>

        <button className="button tracking-form__submit" type="submit">
          {t(isSubmitting ? TEXT.submitting : TEXT.submit)}
        </button>
      </fieldset>

      {problem && (
        <div className="tracking-form__problem" role="alert">
          <p className="tracking-form__problem-text">{t(PROBLEM_TEXT[problem])}</p>
          {OFFERS_WHATSAPP[problem] && (
            <a className="button button--whatsapp" href={whatsAppUrl} rel="noopener" target="_blank">
              {t(TEXT.whatsapp)}
            </a>
          )}
        </div>
      )}
    </form>
  );
};

export default TrackingForm;
