import SectionHeading from '../../../shared/components/SectionHeading';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import type { SafetyContent } from '../../../shared/siteContent/siteContentSchema';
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
    es: 'Lineamientos CTPAT en cada paso de tu embarque.',
    en: 'CTPAT guidelines at every step of your shipment.',
  },
  step: { es: 'Paso', en: 'Step' },
} satisfies Record<string, BilingualText>;

/** El texto de siempre: se muestra mientras no haya nada publicado desde RoelcApp → «Página Web». */
const DEFAULT_SAFETY: SafetyContent = { title: TEXT.title, lead: TEXT.lead, steps: STEPS };

const SafetySection = () => {
  const { t } = useLanguage();
  const content = useSiteContent().safety ?? DEFAULT_SAFETY;

  return (
    <section className="band" id={SECTION_IDS.security}>
      <div className="wrap">
        <SectionHeading lead={t(content.lead)} title={t(content.title)} />

        <ol className="safety__steps">
          {content.steps.map((step, index) => (
            // El Admin puede repetir títulos: la posición es su identidad.
            <li className="safety__step" key={index}>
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
