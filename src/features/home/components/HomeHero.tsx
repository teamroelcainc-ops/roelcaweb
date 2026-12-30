import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import ShipmentSampleCard from './ShipmentSampleCard';
import './HomeHero.css';

const TEXT = {
  title: { es: 'Cruzamos tu carga a tiempo, sin tantas vueltas.', en: 'We cross your freight on time, no runaround.' },
  tagline: { es: 'Servicio · Seguridad · Soluciones', en: 'Service · Safety · Solutions' },
  established: { es: 'Est. 2009', en: 'Est. 2009' },
  quote: { es: 'Cotizar', en: 'Get a quote' },
} satisfies Record<string, BilingualText>;

const HomeHero = () => {
  const { t } = useLanguage();
  // Lo publicado en RoelcApp → «Página Web» (si no hay, el texto de siempre).
  const text = useSiteContent().home ?? TEXT;

  return (
    <section className="home-hero" id={SECTION_IDS.home}>
      <div className="home-hero__grid wrap">
        <div>
          <h1 className="home-hero__title">{t(text.title)}</h1>
          {t(text.tagline) && <p className="home-hero__tagline">{t(text.tagline)}</p>}
          {t(text.established) && <p className="home-hero__established">{t(text.established)}</p>}
          <a className="button home-hero__quote" href={`#${SECTION_IDS.portal}`}>
            {t(text.quote)}
          </a>
        </div>

        <ShipmentSampleCard />
      </div>
    </section>
  );
};

export default HomeHero;
