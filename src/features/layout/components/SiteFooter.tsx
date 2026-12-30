import logoUrl from '../../../assets/logo.webp';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import { buildWhatsAppUrl } from '../../../shared/utils/buildWhatsAppUrl';
import './SiteFooter.css';

const SECTION_LINKS: readonly { sectionId: string; label: BilingualText }[] = [
  { sectionId: SECTION_IDS.about, label: { es: 'Nosotros', en: 'About us' } },
  { sectionId: SECTION_IDS.services, label: { es: 'Servicio', en: 'Service' } },
  { sectionId: SECTION_IDS.security, label: { es: 'Seguridad', en: 'Safety' } },
  { sectionId: SECTION_IDS.solutions, label: { es: 'Soluciones', en: 'Solutions' } },
  { sectionId: SECTION_IDS.contact, label: { es: 'Contacto', en: 'Contact' } },
  { sectionId: SECTION_IDS.jobs, label: { es: 'Bolsa de Trabajo', en: 'Careers' } },
];

const TEXT = {
  footerNav: { es: 'Enlaces del pie de página', en: 'Footer links' },
  portal: { es: 'Portal Roelca', en: 'Roelca Portal' },
  certificates: { es: 'Constancias', en: 'Employment and commercial letters' },
  feedback: { es: 'Buzón', en: 'Feedback box' },
  privacy: { es: 'Aviso de privacidad', en: 'Privacy notice' },
  portalMessage: {
    es: 'Hola Roelca, quiero consultar mi embarque. Referencia: ',
    en: 'Hi Roelca, I would like to check my shipment. Reference: ',
  },
  legal: {
    es: '© Roelcainc, S.A. de C.V. · Transporte y Logística Internacional · Desde 2009',
    en: '© Roelcainc, S.A. de C.V. · ROELCA INC · International Transportation and Logistics · Since 2009',
  },
} satisfies Record<string, BilingualText>;

const SiteFooter = () => {
  const { t } = useLanguage();
  const { openDialog } = useDialogs();
  // La línea de derechos la puede cambiar el Admin en RoelcApp → «Página Web».
  const text = { ...TEXT, ...useSiteContent().footer };

  // El portal en línea llega con RoelcApp; mientras tanto abre WhatsApp con el mensaje listo.
  const portalUrl = buildWhatsAppUrl(t(TEXT.portalMessage));

  return (
    <footer className="site-footer">
      <div className="site-footer__row wrap">
        <a className="site-footer__logo" href={`#${SECTION_IDS.home}`}>
          <img alt="" height="28" loading="lazy" src={logoUrl} width="40" />
          <span>ROELCA</span>
        </a>

        <nav aria-label={t(TEXT.footerNav)} className="site-footer__nav">
          {SECTION_LINKS.map((link) => (
            <a href={`#${link.sectionId}`} key={link.sectionId}>
              {t(link.label)}
            </a>
          ))}
          <a href={portalUrl} rel="noopener" target="_blank">
            {t(TEXT.portal)}
          </a>
          <button className="link-button" onClick={() => openDialog('feedback')} type="button">
            {t(TEXT.feedback)}
          </button>
          <button className="link-button" onClick={() => openDialog('certificate')} type="button">
            {t(TEXT.certificates)}
          </button>
          <button className="link-button" onClick={() => openDialog('privacy')} type="button">
            {t(TEXT.privacy)}
          </button>
        </nav>
      </div>

      <p className="site-footer__legal wrap">{t(text.legal)}</p>
    </footer>
  );
};

export default SiteFooter;
