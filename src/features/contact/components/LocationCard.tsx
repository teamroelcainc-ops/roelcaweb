import './LocationCard.css';

export type LocationLink = {
  label: string;
  url: string;
};

type LocationCardProps = {
  title: string;
  description: string;
  primaryLink: LocationLink;
  secondaryLink: LocationLink;
};

/** Una ubicación con sus dos enlaces a Google Maps (se abren en otra pestaña). */
const LocationCard = ({ title, description, primaryLink, secondaryLink }: LocationCardProps) => (
  <article className="location-card">
    <svg
      aria-hidden="true"
      className="location-card__icon"
      fill="none"
      height="30"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="30"
    >
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
    <h3 className="location-card__title">{title}</h3>
    <p className="location-card__description">{description}</p>
    <div className="location-card__links">
      <a className="location-card__link location-card__link--primary" href={primaryLink.url} rel="noopener" target="_blank">
        {primaryLink.label}
      </a>
      <a className="location-card__link" href={secondaryLink.url} rel="noopener" target="_blank">
        {secondaryLink.label}
      </a>
    </div>
  </article>
);

export default LocationCard;
