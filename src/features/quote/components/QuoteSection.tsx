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
  listHint: {
    es: 'Configura otro servicio arriba para agregarlo, o llena tus datos y solicita la cotización.',
    en: 'Set up another service above to add it, or fill in your details and request the quote.',
  },
} satisfies Record<string, BilingualText>;

const QuoteSection = () => {
  const { language, t } = useLanguage();
  const { request } = useQuoteStart();
  const [services, setServices] = useState<readonly QuotedService[]>([]);
  const [wasJustAdded, setWasJustAdded] = useState(false);
  const [outcome, setOutcome] = useState<QuoteOutcome | null>(null);

  const serviceCountLabel = `${services.length} ${t(services.length === 1 ? TEXT.service : TEXT.services)}`;

  const addService = (service: QuotedService) => {
    setServices((current) => [...current, service]);
    setWasJustAdded(true);
    setOutcome(null);
  };

  // Si el correo no sale (sin conexión, servidor caído), la cotización no se pierde: se ofrece por WhatsApp.
  // Cotizar = registrar el folio (aviso a Roelca por correo) y abrir WhatsApp con la cotización lista.
  const sendQuote = async (contact: QuoteContact, smsToken: string) => {
    let folio = '';

    try {
      folio = await submitQuote(buildQuoteRequest(language, services, contact, smsToken));
    } catch {
      folio = '';
    }

    const whatsAppUrl = buildWhatsAppUrl(buildQuoteWhatsAppMessage(language, services, contact, folio));
    // Si el navegador bloquea la ventana, queda el botón grande de la pantalla de resultado.
    window.open(whatsAppUrl, '_blank', 'noopener');
    setOutcome({ folio, email: contact.email, whatsAppUrl });
    setServices([]);
    setWasJustAdded(false);
  };

  const removeService = (service: QuotedService) => {
    setServices((current) => current.filter((item) => item.id !== service.id));
    setWasJustAdded(false);
  };

  return (
    <section className="band quote" id={SECTION_IDS.portal}>
      <div className="wrap">
        <p className="eyebrow eyebrow--on-dark">{t(TEXT.eyebrow)}</p>
        <h2 className="section-title">{t(TEXT.title)}</h2>

        <div className="quote__card">
          <h3 className="quote__heading">{t(TEXT.configure)}</h3>
          <p className="quote__hint">{t(TEXT.configureHint)}</p>

          {/* Con `key`, cada pedido desde una tarjeta de «Servicio» abre el formulario de nuevo con ese servicio. */}
          <ServiceConfigurator initialServiceType={request?.service ?? null} key={request?.requestNumber ?? 0} onAdd={addService} />

          <p aria-live="polite" className="quote__status">
            {wasJustAdded && t(TEXT.added)}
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
