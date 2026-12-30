import IconLinkCard from '../../../shared/components/IconLinkCard';
import SectionHeading from '../../../shared/components/SectionHeading';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import { buildWhatsAppUrl } from '../../../shared/utils/buildWhatsAppUrl';
import './SolutionsSection.css';

const TEXT = {
  title: { es: 'Soluciones', en: 'Solutions' },
  lead: { es: 'Todo a un clic.', en: 'Everything one click away.' },
  quoteTitle: { es: 'Cotiza', en: 'Quote' },
  quoteDescription: { es: 'Arma tu cotización en un minuto.', en: 'Build your quote in a minute.' },
  quoteAction: { es: 'Cotizar →', en: 'Get a quote →' },
  shipmentTitle: { es: 'Mi embarque', en: 'My shipment' },
  shipmentDescription: { es: 'Cuenta espejo, POD y factura.', en: 'Mirror account, POD and invoice.' },
  shipmentAction: { es: 'Consultar →', en: 'Check →' },
  shipmentMessage: {
    es: 'Hola Roelca, quiero consultar mi embarque. Referencia: ',
    en: 'Hi Roelca, I would like to check my shipment. Reference: ',
  },
  contactTitle: { es: 'Contacto', en: 'Contact' },
  contactDescription: { es: 'WhatsApp, oficina y ubicaciones.', en: 'WhatsApp, office and locations.' },
  contactAction: { es: 'Ver →', en: 'View →' },
  assistantTitle: { es: 'Asistente', en: 'Assistant' },
  assistantDescription: { es: 'Pregúntame lo que necesites.', en: 'Ask me anything you need.' },
  assistantAction: { es: 'Abrir →', en: 'Open →' },
} satisfies Record<string, BilingualText>;

const ICON_PATHS = {
  quote: 'M9 11h6M9 15h4M6 3h9l4 4v14H6z',
  shipment: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7',
  contact: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7a2.5 2.5 0 1 0 0 .01',
  assistant: 'M4 5h16v11H9l-5 4z',
};

const SolutionsSection = () => {
  const { t } = useLanguage();
  const { openDialog } = useDialogs();
  // Los textos los puede cambiar el Admin en RoelcApp → «Página Web»; lo que hace cada tarjeta, no.
  const text = useSiteContent().solutions ?? TEXT;

  // El portal en línea llega con RoelcApp; mientras tanto «Mi embarque» abre WhatsApp con el mensaje listo.
  const shipmentUrl = buildWhatsAppUrl(t(text.shipmentMessage));

  return (
    <section className="band" id={SECTION_IDS.solutions}>
      <div className="wrap">
        <SectionHeading lead={t(text.lead)} title={t(text.title)} />

        <ul className="solutions__grid">
          <li>
            <IconLinkCard
              actionLabel={t(text.quoteAction)}
              description={t(text.quoteDescription)}
              href={`#${SECTION_IDS.portal}`}
              iconPath={ICON_PATHS.quote}
              title={t(text.quoteTitle)}
            />
          </li>
          <li>
            <IconLinkCard
              actionLabel={t(text.shipmentAction)}
              description={t(text.shipmentDescription)}
              href={shipmentUrl}
              iconPath={ICON_PATHS.shipment}
              isExternal
              title={t(text.shipmentTitle)}
            />
          </li>
          <li>
            <IconLinkCard
              actionLabel={t(text.contactAction)}
              description={t(text.contactDescription)}
              href={`#${SECTION_IDS.contact}`}
              iconPath={ICON_PATHS.contact}
              title={t(text.contactTitle)}
            />
          </li>
          <li>
            <IconLinkCard
              actionLabel={t(text.assistantAction)}
              description={t(text.assistantDescription)}
              iconPath={ICON_PATHS.assistant}
              onSelect={() => {
                openDialog('assistant');
              }}
              title={t(text.assistantTitle)}
            />
          </li>
        </ul>
      </div>
    </section>
  );
};

export default SolutionsSection;
