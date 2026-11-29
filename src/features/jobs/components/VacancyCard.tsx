import './VacancyCard.css';

type VacancyCardProps = {
  position: string;
  summary: string;
  tags: readonly string[];
  applyLabel: string;
  onApply: () => void;
};

const VacancyCard = ({ position, summary, tags, applyLabel, onApply }: VacancyCardProps) => (
  <article className="vacancy-card">
    <h3 className="vacancy-card__position">{position}</h3>
    <p className="vacancy-card__summary">{summary}</p>
    <ul className="vacancy-card__tags">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
    <button className="button vacancy-card__apply" onClick={onApply} type="button">
      {applyLabel}
    </button>
  </article>
);

export default VacancyCard;
