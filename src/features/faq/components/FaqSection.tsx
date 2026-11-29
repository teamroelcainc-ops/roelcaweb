import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { FAQ_ITEMS } from '../faqContent';
import './FaqSection.css';

const TEXT = {
  eyebrow: { es: 'PREGUNTAS FRECUENTES', en: 'FREQUENTLY ASKED QUESTIONS' },
  title: { es: 'Lo que más nos preguntan.', en: 'What people ask us most.' },
} satisfies Record<string, BilingualText>;

/** Cada pregunta se abre y se cierra sola (<details> nativo); la primera empieza abierta. */
const FaqSection = () => {
  const { t } = useLanguage();

  return (
    <section className="band faq" id={SECTION_IDS.faq}>
      <div className="wrap faq__wrap">
        <p className="eyebrow">{t(TEXT.eyebrow)}</p>
        <h2 className="section-title">{t(TEXT.title)}</h2>

        {FAQ_ITEMS.map((item, index) => (
          <details className="faq__item" key={item.id} open={index === 0}>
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
