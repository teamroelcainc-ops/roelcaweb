import { useState } from 'react';
import { SECTION_IDS } from '../../../shared/constants/site';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { useQuoteStart } from '../../../shared/quoteStart/QuoteStartContext';
import { buildWhatsAppUrl } from '../../../shared/utils/buildWhatsAppUrl';
import type { QuoteContact } from '../contactSchema';
import { submitQuote } from '../services/quoteService';
import type { QuotedService } from '../types';
import { buildQuoteRequest, buildQuoteWhatsAppMessage } from '../utils/quoteRequest';
import QuoteContactForm from './QuoteContactForm';
import QuoteResult from './QuoteResult';
import type { QuoteOutcome } from './QuoteResult';
import ServiceConfigurator from './ServiceConfigurator';
import { useSiteContent } from '../../../shared/siteContent/SiteContentContext';
import './QuoteSection.css';

const TEXT = {
  eyebrow: { es: 'COTIZA', en: 'QUOTE' },
  title: { es: 'Arma tu cotización en un minuto.', en: 'Build your quote in a minute.' },
  configure: { es: 'Configura tu servicio', en: 'Set up your service' },
  configureHint: {
    es: 'Puedes agregar varios servicios a la misma cotización: por ejemplo una importación, una exportación, un movimiento y un flete.',
    en: 'You can add several services to the same quote: for example an import, an export, a local move and a freight.',
  },
  yourQuote: { es: 'Tu cotización', en: 'Your quote' },
  service: { es: 'servicio', en: 'service' },
  services: { es: 'servicios', en: 'services' },
  remove: { es: 'Quitar', en: 'Remove' },
  added: { es: 'Servicio agregado. Puedes configurar otro.', en: 'Service added. You can set up another one.' },
  clear: { es: 'Limpiar formulario', en: 'Clear form' },
  cleared: { es: 'Formulario limpio. Empieza de nuevo.', en: 'Form cleared. Start over.' },
  listHint: {
    es: 'Configura otro servicio arriba para agregarlo, o llena tus datos y solicita la cotización.',
    en: 'Set up another service above to add it, or fill in your details and request the quote.',
  },
} satisfies Record<string, BilingualText>;

/** Aviso bajo el formulario: se agregó un servicio o se limpió todo. */
type Notice = 'added' | 'cleared';

const QuoteSection = () => {
  const { language, t } = useLanguage();
  // Título y nota los puede cambiar el Admin en RoelcApp → «Página Web»; el formulario, no.
  const text = { ...TEXT, ...useSiteContent().quote };
  const { request } = useQuoteStart();
  const [services, setServices] = useState<readonly QuotedService[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [outcome, setOutcome] = useState<QuoteOutcome | null>(null);
  // «Limpiar formulario» vuelve a montar el configurador vacío, aunque haya llegado desde una tarjeta de «Servicio».
  const [clearCount, setClearCount] = useState(0);
  const [clearedRequestNumber, setClearedRequestNumber] = useState<number | null>(null);

  const initialServiceType = request && request.requestNumber !== clearedRequestNumber ? request.service : null;
  const configuratorKey = `${request?.requestNumber ?? 0}-${clearCount}`;

  const serviceCountLabel = `${services.length} ${t(services.length === 1 ? TEXT.service : TEXT.services)}`;

  const addService = (service: QuotedService) => {
    setServices((current) => [...current, service]);
    setNotice('added');
    setOutcome(null);
  };

  /** Borra todo (el servicio que se estaba armando, la lista y el resultado) y empieza de cero. */
  const clearForm = () => {
    setServices([]);
    setOutcome(null);
    setNotice('cleared');
    setClearedRequestNumber(request?.requestNumber ?? null);
    setClearCount((count) => count + 1);
  };

  // Si el correo no sale (sin conexión, servidor caído), la cotización no se pierde: se ofrece por WhatsApp.
  const sendQuote = async (contact: QuoteContact) => {
    let folio = '';

    try {
      folio = await submitQuote(buildQuoteRequest(language, services, contact));
    } catch {
      folio = '';
    }

    setOutcome({
      folio,
      email: contact.email,
      whatsAppUrl: buildWhatsAppUrl(buildQuoteWhatsAppMessage(language, services, contact, folio)),
    });
    setServices([]);
    setNotice(null);
  };

  const removeService = (service: QuotedService) => {
    setServices((current) => current.filter((item) => item.id !== service.id));
    setNotice(null);
  };

  return (
    <section className="band quote" id={SECTION_IDS.portal}>
      <div className="wrap">
        {t(text.eyebrow) && <p className="eyebrow eyebrow--on-dark">{t(text.eyebrow)}</p>}
        <h2 className="section-title">{t(text.title)}</h2>

        <div className="quote__card">
          <div className="quote__card-header">
            <h3 className="quote__heading">{t(TEXT.configure)}</h3>
            <button className="quote__clear" onClick={clearForm} type="button">
              {t(TEXT.clear)}
            </button>
          </div>
          {t(text.configureHint) && <p className="quote__hint">{t(text.configureHint)}</p>}

          {/* Con `key`, cada pedido desde una tarjeta de «Servicio» abre el formulario de nuevo con ese servicio. */}
          <ServiceConfigurator initialServiceType={initialServiceType} key={configuratorKey} onAdd={addService} />

          <p aria-live="polite" className="quote__status">
            {notice && t(TEXT[notice])}
          </p>

          {services.length > 0 && (
            <div className="quote__list">
              <p className="quote__list-title">
                {t(TEXT.yourQuote)} · {serviceCountLabel}
              </p>
              <ol className="quote__services">
                {services.map((service, index) => (
                  <li className="quote__service" key={service.id}>
                    <div>
                      <b>
                        {index + 1}. {t(service.legend)}
                      </b>
                      {service.detail.es && <small className="quote__service-detail">{t(service.detail)}</small>}
                    </div>
                    <button
                      aria-label={`${t(TEXT.remove)}: ${t(service.legend)}`}
                      className="quote__remove"
                      onClick={() => removeService(service)}
                      type="button"
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
              </ol>
              <p className="quote__hint">{t(TEXT.listHint)}</p>
            </div>
          )}

          {services.length > 0 && <QuoteContactForm onSubmit={sendQuote} serviceCount={services.length} />}

          {outcome && <QuoteResult outcome={outcome} />}
        </div>
      </div>
    </section>
  );
};

export default QuoteSection;
