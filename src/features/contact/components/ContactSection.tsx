import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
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
  hours: {
    es: 'WhatsApp +52 867 196 4690 · Oficina: L-V 9:00 a 19:00, S 8:00 a 14:00 · Tráfico: L-V 7:00 a 23:00, S 7:00 a 18:00',
    en: 'WhatsApp +52 867 196 4690 · Office: Mon-Fri 9 am-7 pm, Sat 8 am-2 pm · Dispatch: Mon-Fri 7 am-11 pm, Sat 7 am-6 pm',
  },
  viewOnMaps: { es: 'Ver en Google Maps', en: 'View on Google Maps' },
  directions: { es: 'Cómo llegar', en: 'Directions' },
  liveTraffic: { es: 'Ver tráfico ahora', en: 'See live traffic' },
  mapsHint: {
    es: 'Los enlaces abren Google Maps en una pestaña nueva. "Ver tráfico ahora" abre el puente con la capa de tráfico encendida.',
    en: 'Links open Google Maps in a new tab. "See live traffic" opens the bridge with the traffic layer on.',
  },
} satisfies Record<string, BilingualText>;

type Location = {
  id: string;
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
      es: `${OFFICE_ADDRESS}. Oficina de lunes a viernes de 9:00 a 19:00 y sábado de 8:00 a 14:00. De aquí salen nuestras unidades.`,
      en: `${OFFICE_ADDRESS}. Office open Monday to Friday 9 am to 7 pm and Saturday 8 am to 2 pm. Our trucks dispatch from here.`,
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

  return (
    <section className="band" id={SECTION_IDS.contact}>
      <div className="wrap">
        <p className="eyebrow">{t(TEXT.eyebrow)}</p>
        <h2 className="section-title">{t(TEXT.title)}</h2>

        <div className="contact__call">
          <p className="contact__lead">{t(TEXT.lead)}</p>
          <a className="button button--whatsapp" href={buildWhatsAppUrl(t(TEXT.whatsAppMessage))} rel="noopener" target="_blank">
            {t(TEXT.whatsApp)}
          </a>
        </div>

        <address className="contact__office">
          <span>
            <b>{t(TEXT.office)}</b> · {OFFICE_ADDRESS}
          </span>
          <span>{t(TEXT.hours)}</span>
        </address>

        <ul className="contact__locations">
          {LOCATIONS.map((location) => (
            <li key={location.id}>
              <LocationCard
                description={t(location.description)}
                primaryLink={{ label: t(location.primaryLabel), url: location.primaryUrl }}
                secondaryLink={{ label: t(TEXT.directions), url: location.directionsUrl }}
                title={t(location.title)}
              />
            </li>
          ))}
        </ul>

        <p className="contact__hint">{t(TEXT.mapsHint)}</p>
      </div>
    </section>
  );
};

export default ContactSection;
