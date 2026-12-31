import { useEffect, useRef, useState } from 'react';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useIsHashActive } from '../../../shared/hooks/useIsHashActive';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { isPreviewMode } from '../../../shared/preview/previewMode';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import { useVacancies } from '../hooks/useVacancies';
import { GENERAL_POOL_POSITION } from '../vacancies';
import JobApplicationForm from './JobApplicationForm';
import VacancyCard from './VacancyCard';
import './JobsSection.css';

const TEXT = {
  back: { es: '← Volver', en: '← Back' },
  eyebrow: { es: 'BOLSA DE TRABAJO', en: 'CAREERS' },
  title: { es: 'Trabaja con nosotros.', en: 'Work with us.' },
  noVacancies: {
    es: 'Por ahora no hay vacantes publicadas. Envía tu currículum a nuestra bolsa general y te contactamos.',
    en: "There are no open positions right now. Send your résumé to our general pool and we'll contact you.",
  },
  apply: { es: 'Aplicar', en: 'Apply' },
  applyNow: { es: 'Postularme', en: 'Apply now' },
} satisfies Record<string, BilingualText>;

/**
 * Bolsa de trabajo. Como en la página actual, no está en el recorrido normal: solo se muestra cuando
 * alguien llega por su enlace (#empleo, «Bolsa de Trabajo» en el pie).
 */
const JobsSection = () => {
  const { t } = useLanguage();
  // Textos y vacantes los publica el Admin (o RH) en RoelcApp → «Página Web».
  const published = useSiteContent().jobs;
  const text = published ? { ...TEXT, eyebrow: published.eyebrow, title: published.title, noVacancies: published.noVacancies } : TEXT;
  const vacancies = useVacancies();
  const isLinkedTo = useIsHashActive(SECTION_IDS.jobs);
  // En la vista previa de RoelcApp se muestra siempre, para poder editarla.
  const isVisible = isLinkedTo || isPreviewMode();
  const sectionRef = useRef<HTMLElement>(null);
  /** Puesto del formulario abierto; null = cerrado. */
  const [applyingPosition, setApplyingPosition] = useState<string | null>(null);

  // La sección aparece DESPUÉS de que el navegador intentó ir a #empleo: hay que llevarlo ahí.
  //   (En la vista previa no: se abriría la página directo en la Bolsa de trabajo.)
  useEffect(() => {
    if (isLinkedTo) sectionRef.current?.scrollIntoView({ block: 'start' });
  }, [isLinkedTo]);

  if (!isVisible) return null;

  return (
    <section className="band jobs" id={SECTION_IDS.jobs} ref={sectionRef}>
      <div className="wrap">
        <a className="jobs__back" href={`#${SECTION_IDS.home}`}>
          {t(TEXT.back)}
        </a>
        {t(text.eyebrow) && <p className="eyebrow">{t(text.eyebrow)}</p>}
        <h2 className="section-title">{t(text.title)}</h2>

        {vacancies.length > 0 ? (
          <ul className="jobs__vacancies">
            {vacancies.map((vacancy) => (
              <li key={vacancy.id}>
                <VacancyCard
                  applyLabel={t(TEXT.apply)}
                  onApply={() => setApplyingPosition(vacancy.position.es)}
                  position={t(vacancy.position)}
                  summary={t(vacancy.summary)}
                  tags={vacancy.tags.map((tag) => t(tag))}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="jobs__empty">{t(text.noVacancies)}</p>
        )}

        {applyingPosition === null ? (
          <button className="button jobs__apply" onClick={() => setApplyingPosition(GENERAL_POOL_POSITION)} type="button">
            {t(TEXT.applyNow)}
          </button>
        ) : (
          // La key reinicia el formulario al elegir otra vacante.
          <JobApplicationForm initialPosition={applyingPosition} key={applyingPosition} />
        )}
      </div>
    </section>
  );
};

export default JobsSection;
