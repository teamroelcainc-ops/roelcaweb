import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import { formatMonthYear } from '../../../shared/utils/formatMonthYear';
import { useReviews } from '../hooks/useReviews';
import { MAX_RATING } from '../reviewsSchema';
import './ReviewsSection.css';

const TEXT = {
  eyebrow: { es: 'OPINIONES', en: 'REVIEWS' },
  title: { es: 'Lo que dicen nuestros clientes.', en: 'What our customers say.' },
  outOfFive: { es: 'de 5 estrellas', en: 'out of 5 stars' },
} satisfies Record<string, BilingualText>;

/** Opiniones que Gerencia aprobó. Como en la página actual, la sección no aparece si no hay ninguna. */
const ReviewsSection = () => {
  const { language, t } = useLanguage();
  // Título publicado en RoelcApp → «Página Web»; las opiniones vienen de Google.
  const heading = { ...TEXT, ...useSiteContent().reviews };
  const reviews = useReviews();

  if (reviews.length === 0) return null;

  return (
    <section className="band" id={SECTION_IDS.reviews}>
      <div className="wrap">
        {t(heading.eyebrow) && <p className="eyebrow">{t(heading.eyebrow)}</p>}
        <h2 className="section-title">{t(heading.title)}</h2>

        <ul className="reviews__grid">
          {reviews.map((review) => (
            <li className="reviews__card" key={`${review.date}-${review.signature}-${review.comment}`}>
              <p aria-label={`${review.rating} ${t(TEXT.outOfFive)}`} className="reviews__stars" role="img">
                <span aria-hidden="true">{'★'.repeat(review.rating)}</span>
                <span aria-hidden="true" className="reviews__stars-empty">
                  {'★'.repeat(MAX_RATING - review.rating)}
                </span>
              </p>
              <blockquote className="reviews__comment">“{review.comment}”</blockquote>
              <p className="reviews__signature">
                {review.signature} · {formatMonthYear(review.date, language)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ReviewsSection;
