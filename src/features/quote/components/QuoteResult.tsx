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
    es: 'Revisa tu correo y da clic en «Confirmar mi correo». Si prefieres, recibe tu cotización por WhatsApp.',
    en: 'Check your inbox and click «Confirm my email». If you prefer, get your quote on WhatsApp.',
  },
  whatsAppSent: { es: 'Recibir mi cotización por WhatsApp', en: 'Get my quote on WhatsApp' },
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
  const sentTitle =
    language === 'en' ? `Request ${outcome.folio} sent to ${outcome.email}` : `Solicitud ${outcome.folio} enviada a ${outcome.email}`;

  return (
    <div className={`quote-result${wasSent ? '' : ' quote-result--failed'}`} role="status">
      <p className="quote-result__title">{wasSent ? sentTitle : t(TEXT.failedTitle)}</p>
      <p className="quote-result__hint">{t(wasSent ? TEXT.sentHint : TEXT.failedHint)}</p>
      <a className="button button--whatsapp quote-result__whatsapp" href={outcome.whatsAppUrl} rel="noopener" target="_blank">
        {t(wasSent ? TEXT.whatsAppSent : TEXT.whatsApp)}
      </a>
    </div>
  );
};

export default QuoteResult;
