import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { buildWhatsAppUrl } from '../../../shared/utils/buildWhatsAppUrl';
import './ShipmentSampleCard.css';

type StepState = 'done' | 'current' | 'pending';

const STEPS: readonly { label: BilingualText; time: string; state: StepState }[] = [
  { label: { es: 'Programado', en: 'Scheduled' }, time: '07:30', state: 'done' },
  { label: { es: 'Recolectado en origen', en: 'Picked up at origin' }, time: '08:15', state: 'done' },
  { label: { es: 'En cruce · Puente III', en: 'Crossing · World Trade Bridge' }, time: '10:42', state: 'current' },
  { label: { es: 'En tránsito a destino', en: 'In transit to destination' }, time: '', state: 'pending' },
  { label: { es: 'Entregado', en: 'Delivered' }, time: '', state: 'pending' },
];

// El portal en línea llega con RoelcApp; mientras tanto cada acción abre WhatsApp con el mensaje listo.
const ACTIONS: readonly { title: BilingualText; hint: BilingualText; message: BilingualText }[] = [
  {
    title: { es: 'Cuenta Espejo', en: 'Mirror Account' },
    hint: { es: 'Consulta con tu referencia', en: 'Check with your reference' },
    message: {
      es: 'Hola Roelca, quiero consultar mi embarque. Referencia: ',
      en: 'Hi Roelca, I would like to check my shipment. Reference: ',
    },
  },
  {
    title: { es: 'Descarga tu POD', en: 'Download your POD' },
    hint: { es: 'Prueba de entrega', en: 'Proof of delivery' },
    message: { es: 'Hola Roelca, necesito el POD de la referencia: ', en: 'Hi Roelca, I need the POD for reference: ' },
  },
  {
    title: { es: 'Descarga tu Factura', en: 'Download your invoice' },
    hint: { es: 'Con tu usuario', en: 'With your username' },
    message: {
      es: 'Hola Roelca, necesito la factura de la referencia: ',
      en: 'Hi Roelca, I need the invoice for reference: ',
    },
  },
];

const TEXT = {
  heading: { es: 'Así sigues tu embarque · ejemplo', en: 'This is how you track your shipment · sample' },
  updated: { es: '● Actualizado hace 5 min', en: '● Updated 5 min ago' },
  status: { es: 'En cruce', en: 'Crossing now' },
  description: {
    es: 'Cruce de Importación · Caja cargada · 240 Laredo',
    en: 'Import crossing · Loaded dry van · 240 Laredo',
  },
} satisfies Record<string, BilingualText>;

const SAMPLE_REFERENCE = 'TR-123456-001';

const ShipmentSampleCard = () => {
  const { t } = useLanguage();

  return (
    <article className="shipment-sample">
      <header className="shipment-sample__header">
        <span>{t(TEXT.heading)}</span>
        <span className="shipment-sample__updated">{t(TEXT.updated)}</span>
      </header>

      <p className="shipment-sample__summary">
        <b className="shipment-sample__reference">{SAMPLE_REFERENCE}</b>
        <span className="shipment-sample__status">{t(TEXT.status)}</span>
      </p>
      <p className="shipment-sample__description">{t(TEXT.description)}</p>

      <ol className="shipment-sample__steps">
        {STEPS.map((step) => (
          <li className={`shipment-sample__step shipment-sample__step--${step.state}`} key={step.label.es}>
            <span aria-hidden="true" className="shipment-sample__dot" />
            <span className="shipment-sample__step-label">{t(step.label)}</span>
            {step.time && <span className="shipment-sample__step-time">{step.time}</span>}
          </li>
        ))}
      </ol>

      <ul className="shipment-sample__actions">
        {ACTIONS.map((action) => (
          <li key={action.title.es}>
            <a className="shipment-sample__action" href={buildWhatsAppUrl(t(action.message))} rel="noopener" target="_blank">
              <b>{t(action.title)}</b>
              <span>{t(action.hint)}</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
};

export default ShipmentSampleCard;
