import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { ACCEPT_LEGAL, ACCEPT_LEGAL_REQUIRED, PRIVACY_SHORT_NOTICE, READ_PRIVACY, READ_TERMS } from '../../../shared/legal/legalTexts';
import { EMPTY_QUOTE_CONTACT, quoteContactSchema } from '../contactSchema';
import type { QuoteContact } from '../contactSchema';
import './QuoteContactForm.css';

type QuoteContactFormProps = {
  serviceCount: number;
  /** Envía la cotización. El formulario queda bloqueado hasta que termina; quien lo usa lo retira al terminar. */
  onSubmit: (contact: QuoteContact) => Promise<void>;
};

const TEXT = {
  legend: { es: 'Tus datos', en: 'Your details' },
  name: { es: 'Nombre', en: 'Name' },
  company: { es: 'Empresa', en: 'Company' },
  email: { es: 'Correo', en: 'Email' },
  emailPlaceholder: { es: 'Aquí te llega tu cotización', en: 'Your quote will arrive here' },
  whatsappPlaceholder: { es: '10 dígitos', en: '10 digits' },
  submit: { es: 'Solicitar cotización', en: 'Request a quote' },
  services: { es: 'servicios', en: 'services' },
  sending: { es: 'Enviando…', en: 'Sending…' },
} satisfies Record<string, BilingualText>;

/** Texto de cada clave de error de quoteContactSchema. */
const ERROR_MESSAGES: Record<string, BilingualText> = {
  nameRequired: { es: 'Escribe tu nombre.', en: 'Enter your name.' },
  emailRequired: { es: 'Escribe tu correo.', en: 'Enter your email.' },
  emailInvalid: { es: 'Revisa el correo: le falta algo.', en: 'Check the email address: something is missing.' },
  whatsappRequired: { es: 'Escribe tu WhatsApp.', en: 'Enter your WhatsApp number.' },
  whatsappInvalid: { es: 'El WhatsApp lleva al menos 10 dígitos.', en: 'The WhatsApp number needs at least 10 digits.' },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
  legalRequired: ACCEPT_LEGAL_REQUIRED,
};

const QuoteContactForm = ({ serviceCount, onSubmit }: QuoteContactFormProps) => {
  const { t } = useLanguage();
  const { openDialog } = useDialogs();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<QuoteContact>({ resolver: zodResolver(quoteContactSchema), defaultValues: EMPTY_QUOTE_CONTACT });

  const submitLabel = serviceCount > 1 ? `${t(TEXT.submit)} (${serviceCount} ${t(TEXT.services)})` : t(TEXT.submit);

  const { errorProps, renderError } = useFieldErrors(errors, ERROR_MESSAGES);

  return (
    <form className="quote-contact" noValidate onSubmit={handleSubmit(onSubmit)}>
      <fieldset className="quote-contact__fields" disabled={isSubmitting}>
        <legend>{t(TEXT.legend)}</legend>

        <div className="form-row">
          <label className="field">
            {t(TEXT.name)}
            <input autoComplete="name" {...errorProps('name')} {...register('name')} />
            {renderError('name')}
          </label>

          <label className="field">
            {t(TEXT.company)}
            <input autoComplete="organization" {...errorProps('company')} {...register('company')} />
            {renderError('company')}
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            {t(TEXT.email)}
            <input
              autoComplete="email"
              placeholder={t(TEXT.emailPlaceholder)}
              type="email"
              {...errorProps('email')}
              {...register('email')}
            />
            {renderError('email')}
          </label>

          <label className="field">
            WhatsApp
            <input
              autoComplete="tel"
              placeholder={t(TEXT.whatsappPlaceholder)}
              type="tel"
              {...errorProps('whatsapp')}
              {...register('whatsapp')}
            />
            {renderError('whatsapp')}
          </label>
        </div>

        <p className="quote-contact__notice">{t(PRIVACY_SHORT_NOTICE)}</p>
        <label className="quote-contact__legal">
          <input type="checkbox" {...errorProps('acceptsLegal')} {...register('acceptsLegal')} />
          <span>{t(ACCEPT_LEGAL)}</span>
        </label>
        <div className="quote-contact__legal-links">
          <button className="link-button" onClick={() => openDialog('privacy')} type="button">
            {t(READ_PRIVACY)}
          </button>
          <button className="link-button" onClick={() => openDialog('terms')} type="button">
            {t(READ_TERMS)}
          </button>
        </div>
        {renderError('acceptsLegal')}
      </fieldset>

      <button className="button quote-contact__submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? t(TEXT.sending) : submitLabel}
      </button>
    </form>
  );
};

export default QuoteContactForm;
