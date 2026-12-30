import './SectionHeading.css';

type SectionHeadingProps = {
  title: string;
  lead: string;
};

/** Título de sección con la inicial resaltada (las tres «S»: Servicio, Seguridad, Soluciones). */
const SectionHeading = ({ title, lead }: SectionHeadingProps) => {
  const initial = title.charAt(0);
  const rest = title.slice(1);

  return (
    <>
      <h2 aria-label={title} className="section-heading">
        <span aria-hidden="true" className="section-heading__initial">
          {initial}
        </span>
        <span aria-hidden="true">{rest}</span>
      </h2>
      {lead && <p className="section-lead">{lead}</p>}
    </>
  );
};

export default SectionHeading;
