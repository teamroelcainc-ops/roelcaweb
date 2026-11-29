import IconLinkCard from '../../../shared/components/IconLinkCard';
import SectionHeading from '../../../shared/components/SectionHeading';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useQuoteStart } from '../../../shared/quoteStart/QuoteStartContext';
import type { QuoteStartService } from '../../../shared/quoteStart/QuoteStartContext';
import './ServicesSection.css';

const SERVICES: readonly { id: QuoteStartService; iconPath: string; title: BilingualText; description: BilingualText }[] = [
  {
    id: 'crossing',
    iconPath: 'M3 17h18M5 17V9l7-4 7 4v8M9 17v-5h6v5',
    title: { es: 'Cruces', en: 'Crossings' },
    description: {
      es: 'Tu carga del otro lado, a tiempo. Importación y exportación por la 240 Laredo y la 800 Colombia.',
      en: 'Your freight on the other side, on time. Import and export through customs 240 Laredo and 800 Colombia.',
    },
  },
  {
    id: 'freight',
    iconPath: 'M1 6h13v10H1zM14 10h4l3 3v3h-7M5 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
    title: { es: 'Fletes', en: 'Freight' },
    description: {
      es: 'De la planta a su destino, directo o consolidado, en México y Estados Unidos.',
      en: 'From the plant to its destination, direct or consolidated, across Mexico and the United States.',
    },
  },
  {
    id: 'other',
    iconPath: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
    title: { es: 'Otros servicios', en: 'Other services' },
    description: {
      es: '¿Algo fuera de lo común? Movimientos locales, FTZ, forwarding, IMMEX… lo resolvemos.',
      en: "Something out of the ordinary? Local moves, FTZ, forwarding, IMMEX… we've got it.",
    },
  },
];

const TEXT = {
  title: { es: 'Servicio', en: 'Service' },
  lead: {
    es: 'Movemos lo que tu negocio necesita, a donde lo necesite.',
    en: 'We move what your business needs, wherever it needs it.',
  },
  quote: { es: 'Cotizar →', en: 'Get a quote →' },
} satisfies Record<string, BilingualText>;

// Cada tarjeta lleva al cotizador con ese servicio ya elegido.
const ServicesSection = () => {
  const { t } = useLanguage();
  const { startQuoteWith } = useQuoteStart();

  return (
    <section className="band" id={SECTION_IDS.services}>
      <div className="wrap">
        <SectionHeading lead={t(TEXT.lead)} title={t(TEXT.title)} />

        <ul className="services__grid">
          {SERVICES.map((service) => (
            <li key={service.id}>
              <IconLinkCard
                actionLabel={t(TEXT.quote)}
                description={t(service.description)}
                href={`#${SECTION_IDS.portal}`}
                iconPath={service.iconPath}
                onNavigate={() => {
                  startQuoteWith(service.id);
                }}
                title={t(service.title)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ServicesSection;
