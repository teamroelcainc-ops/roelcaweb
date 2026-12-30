import IconLinkCard from '../../../shared/components/IconLinkCard';
import SectionHeading from '../../../shared/components/SectionHeading';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import { useQuoteStart } from '../../../shared/quoteStart/QuoteStartContext';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import type { ServiceIcon, ServicesContent } from '../../../shared/siteContent/siteContentSchema';
import './ServicesSection.css';

const ICON_PATHS: Record<ServiceIcon, string> = {
  cruce: 'M3 17h18M5 17V9l7-4 7 4v8M9 17v-5h6v5',
  flete: 'M1 6h13v10H1zM14 10h4l3 3v3h-7M5 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
  caja: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
};

/** El texto de siempre: se muestra mientras no haya nada publicado desde RoelcApp → «Página Web». */
export const DEFAULT_SERVICES: ServicesContent = {
  title: { es: 'Servicio', en: 'Service' },
  lead: {
    es: 'Movemos lo que tu negocio necesita, a donde lo necesite.',
    en: 'We move what your business needs, wherever it needs it.',
  },
  actionLabel: { es: 'Cotizar →', en: 'Get a quote →' },
  cards: [
    {
      icon: 'cruce',
      quoteService: 'crossing',
      title: { es: 'Cruces', en: 'Crossings' },
      description: {
        es: 'Tu carga del otro lado, a tiempo. Importación y exportación por la 240 Laredo y la 800 Colombia.',
        en: 'Your freight on the other side, on time. Import and export through customs 240 Laredo and 800 Colombia.',
      },
    },
    {
      icon: 'flete',
      quoteService: 'freight',
      title: { es: 'Fletes', en: 'Freight' },
      description: {
        es: 'De la planta a su destino, directo o consolidado, en México y Estados Unidos.',
        en: 'From the plant to its destination, direct or consolidated, across Mexico and the United States.',
      },
    },
    {
      icon: 'caja',
      quoteService: 'other',
      title: { es: 'Otros servicios', en: 'Other services' },
      description: {
        es: '¿Algo fuera de lo común? Movimientos locales, FTZ, forwarding, IMMEX… lo resolvemos.',
        en: "Something out of the ordinary? Local moves, FTZ, forwarding, IMMEX… we've got it.",
      },
    },
  ],
};

// Cada tarjeta lleva al cotizador con su servicio ya elegido. Los textos los puede cambiar el Admin desde la app.
const ServicesSection = () => {
  const { t } = useLanguage();
  const { startQuoteWith } = useQuoteStart();
  const content = useSiteContent().services ?? DEFAULT_SERVICES;

  return (
    <section className="band" id={SECTION_IDS.services}>
      <div className="wrap">
        <SectionHeading lead={t(content.lead)} title={t(content.title)} />

        <ul className="services__grid">
          {content.cards.map((card, index) => (
            // Las tarjetas no tienen id propio: el orden es su identidad (el Admin las acomoda en la app).
            <li key={index}>
              <IconLinkCard
                actionLabel={t(content.actionLabel)}
                description={t(card.description)}
                href={`#${SECTION_IDS.portal}`}
                iconPath={ICON_PATHS[card.icon]}
                onNavigate={() => {
                  startQuoteWith(card.quoteService);
                }}
                title={t(card.title)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ServicesSection;
