import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import type { FaqContent } from '../../../shared/siteContent/siteContentSchema';
import { FAQ_ITEMS } from '../faqContent';
import './FaqSection.css';

const TEXT = {
  eyebrow: { es: 'PREGUNTAS FRECUENTES', en: 'FREQUENTLY ASKED QUESTIONS' },
  title: { es: 'Lo que más nos preguntan.', en: 'What people ask us most.' },
} satisfies Record<string, BilingualText>;

/** El texto de siempre: se muestra mientras no haya nada publicado desde RoelcApp → «Página Web». */
const DEFAULT_FAQ: FaqContent = { ...TEXT, items: FAQ_ITEMS };

/** Cada pregunta se abre y se cierra sola (<details> nativo); la primera empieza abierta. */
const FaqSection = () => {
  const { t } = useLanguage();
  const content = useSiteContent().faq ?? DEFAULT_FAQ;

  return (
    <section className="band faq" id={SECTION_IDS.faq}>
      <div className="wrap faq__wrap">
        {t(content.eyebrow) && <p className="eyebrow">{t(content.eyebrow)}</p>}
        <h2 className="section-title">{t(content.title)}</h2>

        {content.items.map((item, index) => (
          // Las preguntas las acomoda el Admin: la posición es su identidad.
          <details className="faq__item" key={index} open={index === 0}>
            <summary className="faq__question">
              <span>{t(item.question)}</span>
              <span aria-hidden="true" className="faq__marker" />
            </summary>
            <p className="faq__answer">{t(item.answer)}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FaqSection;
