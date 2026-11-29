import './IconLinkCard.css';

type IconLinkCardContent = {
  /** Atributo `d` del trazo del ícono (24 × 24). */
  iconPath: string;
  title: string;
  description: string;
  actionLabel: string;
};

type IconLinkCardAsLink = IconLinkCardContent & {
  href: string;
  /** Abre en otra pestaña (enlaces fuera del sitio, como WhatsApp). */
  isExternal?: boolean;
  /** Algo que hacer además de ir al enlace (por ejemplo, dejar elegido un servicio en el cotizador). */
  onNavigate?: () => void;
};

// La misma tarjeta, pero en vez de llevar a otro lugar hace algo en la página (abrir el asistente).
type IconLinkCardAsButton = IconLinkCardContent & {
  onSelect: () => void;
};

type IconLinkCardProps = IconLinkCardAsLink | IconLinkCardAsButton;

const IconLinkCard = (props: IconLinkCardProps) => {
  const { iconPath, title, description, actionLabel } = props;

  const content = (
    <>
      <span className="icon-link-card__icon">
        <svg
          aria-hidden="true"
          fill="none"
          height="24"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="24"
        >
          <path d={iconPath} />
        </svg>
      </span>
      <h3 className="icon-link-card__title">{title}</h3>
      <p className="icon-link-card__description">{description}</p>
    </>
  );

  if ('onSelect' in props) {
    return (
      // Un botón no puede llevar un título dentro; el botón es la última línea y su área cubre toda la tarjeta.
      <div className="icon-link-card icon-link-card--button">
        {content}
        <button className="icon-link-card__action icon-link-card__action--button" onClick={props.onSelect} type="button">
          {actionLabel}
        </button>
      </div>
    );
  }

  const externalProps = props.isExternal ? { rel: 'noopener', target: '_blank' } : {};

  return (
    <a className="icon-link-card" href={props.href} onClick={props.onNavigate} {...externalProps}>
      {content}
      <span className="icon-link-card__action">{actionLabel}</span>
    </a>
  );
};

export default IconLinkCard;
