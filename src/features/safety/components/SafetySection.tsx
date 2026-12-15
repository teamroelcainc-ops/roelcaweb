import SectionHeading from '../../../shared/components/SectionHeading';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import './SafetySection.css';

const STEPS: readonly { title: BilingualText; description: BilingualText }[] = [
  {
    title: { es: 'Cotiza', en: 'Quote' },
    description: {
      es: 'Tu solicitud queda registrada con folio.',
      en: 'Your request is logged with a folio number.',
    },
  },
  {
    title: { es: 'Regístrate', en: 'Sign up' },
    description: {
      es: 'Llena nuestro formulario en minutos. Validamos a cada socio.',
      en: 'Fill out our form in minutes. We vet every partner.',
    },
  },
  {
    title: { es: 'Programa', en: 'Schedule' },
    description: {
      es: 'Envía tus documentos (formato CCP, carta de instrucciones, etc.). Los revisamos antes de mover tu carga.',
      en: 'Send your documents (Carta Porte, letter of instructions, etc.). We review them before moving your freight.',
    },
  },
  {
    title: { es: 'Rastrea', en: 'Track' },
    description: {
      es: 'Inspección, sellos verificados y estatus en tiempo real.',
      en: 'Inspection, verified seals and real-time status.',
    },
  },
  {
    title: { es: 'Listo', en: 'Done' },
    description: {
      es: 'Entrega con evidencia. Descarga tu POD y factura.',
      en: 'Delivery with evidence. Download your POD and invoice.',
    },
  },
];

const TEXT = {
  title: { es: 'Seguridad', en: 'Safety' },
  lead: {
    es: 'Empresa validada en CTPAT: sus criterios de seguridad en cada paso de tu embarque.',
    en: 'CTPAT-validated company: its security criteria at every step of your shipment.',
  },
  step: { es: 'Paso', en: 'Step' },
} satisfies Record<string, BilingualText>;

const SafetySection = () => {
  const { t } = useLanguage();

  return (
    <section className="band" id={SECTION_IDS.security}>
      <div className="wrap">
        <SectionHeading lead={t(TEXT.lead)} title={t(TEXT.title)} />

        <ol className="safety__steps">
          {STEPS.map((step, index) => (
            <li className="safety__step" key={step.title.es}>
              <b className="safety__step-number">
                {t(TEXT.step)} {index + 1}
              </b>
              <h3 className="safety__step-title">{t(step.title)}</h3>
              <p className="safety__step-description">{t(step.description)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default SafetySection;
