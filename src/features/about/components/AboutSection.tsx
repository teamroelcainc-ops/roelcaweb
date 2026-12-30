import { useState } from 'react';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import type { AboutContent } from '../../../shared/siteContent/siteContentSchema';
import './AboutSection.css';

const TOPICS = [
  {
    id: 'story',
    label: { es: 'Nuestra historia', en: 'Our story' },
    body: {
      es: 'Roelca nació en 2009 en Nuevo Laredo como una empresa familiar. Hoy somos una empresa de transporte y logística internacional, con una red de socios estratégicos y procesos modernizados que nos permiten dar seguimiento en tiempo real a cada servicio, con responsabilidad, puntualidad y respuesta inmediata.',
      en: 'Roelca was founded in 2009 in Nuevo Laredo as a family business. Today we are an international transportation and logistics company with a network of strategic partners and modern processes that let us track every service in real time, with responsibility, punctuality and immediate response.',
    },
  },
  {
    id: 'mission',
    label: { es: 'Misión', en: 'Mission' },
    body: {
      es: 'Dar soluciones logísticas confiables, rápidas y eficientes al comercio entre México y Estados Unidos, con operaciones puntuales, transparentes y seguras, apoyadas en la tecnología y en el trabajo con nuestros socios para simplificar procesos, reducir tiempos y hacer más productivos a nuestros clientes.',
      en: 'To provide reliable, fast and efficient logistics solutions for trade between Mexico and the United States, with punctual, transparent and secure operations, backed by technology and our partners, to simplify processes, cut lead times and make our customers more productive.',
    },
  },
  {
    id: 'vision',
    label: { es: 'Visión', en: 'Vision' },
    body: {
      es: 'Ser la red logística líder en la frontera México–Estados Unidos, reconocida como el socio estratégico que une personas, empresas y fronteras, y transformar la experiencia del transporte con innovación, eficiencia y nuestra filosofía de Respuesta Inmediata.',
      en: 'To be the leading logistics network on the Mexico–U.S. border, recognized as the strategic partner that connects people, businesses and borders, and to transform the transportation experience through innovation, efficiency and our Immediate Response philosophy.',
    },
  },
] as const satisfies readonly { id: string; label: BilingualText; body: BilingualText }[];

const TEXT = {
  eyebrow: { es: 'NOSOTROS', en: 'ABOUT US' },
  title: {
    es: 'Una empresa familiar de la frontera, con visión de futuro.',
    en: 'A family business from the border, with a vision for the future.',
  },
  topicGroup: { es: 'Sobre Roelca', en: 'About Roelca' },
} satisfies Record<string, BilingualText>;

/** El texto de siempre: se muestra mientras no haya nada publicado desde RoelcApp → «Página Web». */
const DEFAULT_ABOUT: AboutContent = { eyebrow: TEXT.eyebrow, title: TEXT.title, topics: TOPICS };

const AboutSection = () => {
  const { t } = useLanguage();
  const content = useSiteContent().about ?? DEFAULT_ABOUT;
  // Los temas los puede cambiar el Admin: se elige por posición (el primero, abierto).
  const [activeIndex, setActiveIndex] = useState(0);

  const activeTopic = content.topics[activeIndex] ?? content.topics[0];

  return (
    <section className="band" id={SECTION_IDS.about}>
      <div className="wrap">
        {t(content.eyebrow) && <p className="eyebrow">{t(content.eyebrow)}</p>}
        <h2 className="section-title">{t(content.title)}</h2>

        <div aria-label={t(TEXT.topicGroup)} className="about__topics" role="group">
          {content.topics.map((topic, index) => (
            <button
              aria-pressed={index === activeIndex}
              className={`about__topic${index === activeIndex ? ' about__topic--active' : ''}`}
              key={topic.label.es}
              onClick={() => setActiveIndex(index)}
              type="button"
            >
              {t(topic.label)}
            </button>
          ))}
        </div>

        <p aria-live="polite" className="about__body">
          {activeTopic ? t(activeTopic.body) : ''}
        </p>
      </div>
    </section>
  );
};

export default AboutSection;
