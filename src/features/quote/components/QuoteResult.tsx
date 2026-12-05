import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import './QuoteResult.css';

export type QuoteOutcome = {
  /** Vacío = el correo no salió. */
  folio: string;
  email: string;
  /** Enlace de WhatsApp con la cotización completa. */
  whatsAppUrl: string;
};

type QuoteResultProps = {
  outcome: QuoteOutcome;
};

const TEXT = {
  sentHint: {
    es: 'Manda el mensaje que se abrió en WhatsApp y un ejecutivo de Roelca te responde con el precio.',
    en: 'Send the message that opened in WhatsApp and a Roelca agent will reply with the price.',
  },
  emailHint: {
    es: 'También te enviamos una copia por correo: da clic en «Confirmar mi correo».',
    en: 'We also emailed you a copy: click «Confirm my email».',
  },
  whatsAppSent: { es: 'Abrir WhatsApp para enviar', en: 'Open WhatsApp to send' },
  failedTitle: { es: 'No pudimos enviar tu solicitud por correo', en: 'We could not send your request by email' },
  failedHint: {
    es: 'Envíanosla por WhatsApp y te respondemos enseguida.',
    en: 'Send it to us via WhatsApp and we will reply right away.',
  },
  whatsApp: { es: 'Enviar por WhatsApp', en: 'Send via WhatsApp' },
} satisfies Record<string, BilingualText>;

/** Lo que ve el visitante después de pedir la cotización: confirmación, o el camino por WhatsApp si falló. */
const QuoteResult = ({ outcome }: QuoteResultProps) => {
  const { language, t } = useLanguage();

  const wasSent = outcome.folio !== '';
  const sentTitle = language === 'en' ? `Quote request ${outcome.folio}` : `Solicitud de cotización ${outcome.folio}`;

  return (
    <div className={`quote-result${wasSent ? '' : ' quote-result--failed'}`} role="status">
      <p className="quote-result__title">{wasSent ? sentTitle : t(TEXT.failedTitle)}</p>
      <p className="quote-result__hint">{t(wasSent ? TEXT.sentHint : TEXT.failedHint)}</p>
      {wasSent && outcome.email && <p className="quote-result__hint">{t(TEXT.emailHint)}</p>}
      <a className="button button--whatsapp quote-result__whatsapp" href={outcome.whatsAppUrl} rel="noopener" target="_blank">
        {t(wasSent ? TEXT.whatsAppSent : TEXT.whatsApp)}
      </a>
    </div>
  );
};

export default QuoteResult;
