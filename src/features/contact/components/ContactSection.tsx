import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import { buildWhatsAppUrl } from '../../../shared/utils/buildWhatsAppUrl';
import LocationCard from './LocationCard';
import './ContactSection.css';

const OFFICE_ADDRESS = 'Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290';
const OFFICE_MAP_QUERY = 'Mar+de+las+Antillas+947,+La+Paz,+88290+Nuevo+Laredo,+Tamaulipas';

const mapSearchUrl = (query: string): string => `https://www.google.com/maps/search/?api=1&query=${query}`;
const mapDirectionsUrl = (destination: string): string => `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
/** Abre el mapa centrado en el puente con la capa de tráfico encendida. */
const mapTrafficUrl = (latitude: number, longitude: number): string =>
  `https://www.google.com/maps/@?api=1&map_action=map&center=${latitude}%2C${longitude}&zoom=15&layer=traffic`;

const TEXT = {
  eyebrow: { es: 'CONTACTO', en: 'CONTACT' },
  title: { es: '¿Tienes alguna urgencia?', en: 'Got something urgent?' },
  lead: { es: 'Escríbenos y juntos encontramos la solución.', en: "Message us and together we'll find the solution." },
  whatsApp: { es: 'Escríbenos por WhatsApp', en: 'Message us on WhatsApp' },
  whatsAppMessage: { es: 'Hola Roelca, ¿me podrían apoyar con un servicio?', en: 'Hi Roelca, could you help me with a service?' },
  office: { es: 'Oficina y patio', en: 'Office and yard' },
  hours: { es: 'WhatsApp +52 867 196 4690 · Oficina: 8:30 a 19:00 hrs', en: 'WhatsApp +52 867 196 4690 · Office: 8:30 am to 7:00 pm' },
  viewOnMaps: { es: 'Ver en Google Maps', en: 'View on Google Maps' },
  directions: { es: 'Cómo llegar', en: 'Directions' },
  liveTraffic: { es: 'Ver tráfico ahora', en: 'See live traffic' },
  mapsHint: {
    es: 'Los enlaces abren Google Maps en una pestaña nueva. "Ver tráfico ahora" abre el puente con la capa de tráfico encendida.',
    en: 'Links open Google Maps in a new tab. "See live traffic" opens the bridge with the traffic layer on.',
  },
} satisfies Record<string, BilingualText>;

type Location = {
  id: 'office' | 'worldTradeBridge' | 'colombiaBridge';
  title: BilingualText;
  description: BilingualText;
  primaryLabel: BilingualText;
  primaryUrl: string;
  directionsUrl: string;
};

const LOCATIONS: readonly Location[] = [
  {
    id: 'office',
    title: { es: 'Roelca · Oficina y patio', en: 'Roelca · Office and yard' },
    description: {
      es: `${OFFICE_ADDRESS}. Oficina de 8:30 a 19:00 hrs. De aquí salen nuestras unidades.`,
      en: `${OFFICE_ADDRESS}. Office open 8:30 am to 7:00 pm. Our trucks dispatch from here.`,
    },
    primaryLabel: TEXT.viewOnMaps,
    primaryUrl: mapSearchUrl(OFFICE_MAP_QUERY),
    directionsUrl: mapDirectionsUrl(OFFICE_MAP_QUERY),
  },
  {
    id: 'worldTradeBridge',
    title: { es: 'Puente III · Comercio Mundial', en: 'World Trade Bridge (Puente III)' },
    description: {
      es: 'Puente de carga entre Nuevo Laredo y Laredo, TX, para despacho por la aduana de Laredo.',
      en: 'Cargo bridge between Nuevo Laredo and Laredo, TX, cleared through Laredo customs.',
    },
    primaryLabel: TEXT.liveTraffic,
    primaryUrl: mapTrafficUrl(27.597291, -99.537119),
    directionsUrl: mapDirectionsUrl('Puente+Internacional+Comercio+Mundial+Nuevo+Laredo'),
  },
  {
    id: 'colombiaBridge',
    title: { es: 'Puente Colombia', en: 'Colombia Bridge' },
    description: {
      es: 'Puente de carga Colombia–Solidaridad, al noroeste de Nuevo Laredo, para despacho por la aduana de Colombia.',
      en: 'Colombia–Solidarity cargo bridge, northwest of Nuevo Laredo, cleared through Colombia customs.',
    },
    primaryLabel: TEXT.liveTraffic,
    primaryUrl: mapTrafficUrl(27.699716, -99.745646),
    directionsUrl: mapDirectionsUrl('Puente+Internacional+Colombia+Solidaridad'),
  },
];

const ContactSection = () => {
  const { t } = useLanguage();
  // Textos, dirección y ubicaciones los publica el Admin en RoelcApp → «Página Web». El número de WhatsApp y los
  // enlaces de los puentes no cambian; el mapa de la oficina busca la dirección publicada.
  const published = useSiteContent().contact;
  const text = { ...TEXT, ...published };
  const address = published ? t(published.address) : OFFICE_ADDRESS;
  const officeQuery = published ? encodeURIComponent(published.address.es) : OFFICE_MAP_QUERY;
  const locations = LOCATIONS.map((location) => {
    const override = published?.locations[location.id];
    const officeLinks =
      location.id === 'office' && published ? { primaryUrl: mapSearchUrl(officeQuery), directionsUrl: mapDirectionsUrl(officeQuery) } : {};
    return { ...location, ...override, ...officeLinks };
  });

  return (
    <section className="band" id={SECTION_IDS.contact}>
      <div className="wrap">
        {t(text.eyebrow) && <p className="eyebrow">{t(text.eyebrow)}</p>}
        <h2 className="section-title">{t(text.title)}</h2>

        <div className="contact__call">
          {t(text.lead) && <p className="contact__lead">{t(text.lead)}</p>}
          <a className="button button--whatsapp" href={buildWhatsAppUrl(t(text.whatsAppMessage))} rel="noopener" target="_blank">
            {t(text.whatsApp)}
          </a>
        </div>

        <address className="contact__office">
          <span>
            <b>{t(text.office)}</b> · {address}
          </span>
          {t(text.hours) && <span>{t(text.hours)}</span>}
        </address>

        <ul className="contact__locations">
          {locations.map((location) => (
            <li key={location.id}>
              <LocationCard
                description={t(location.description)}
                primaryLink={{ label: t(location.primaryLabel), url: location.primaryUrl }}
                secondaryLink={{ label: t(text.directions), url: location.directionsUrl }}
                title={t(location.title)}
              />
            </li>
          ))}
        </ul>

        {t(text.mapsHint) && <p className="contact__hint">{t(text.mapsHint)}</p>}
      </div>
    </section>
  );
};

export default ContactSection;
