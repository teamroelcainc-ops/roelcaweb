import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { COUNTRY_CODES, COUNTRY_CODE_LABELS, EMPTY_QUOTE_CONTACT, quoteContactSchema } from '../contactSchema';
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
  countryCode: { es: 'Lada del país', en: 'Country code' },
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
  whatsappInvalid: {
    es: 'Escribe los 10 dígitos de tu WhatsApp (la lada se elige a la izquierda).',
    en: 'Enter the 10 digits of your WhatsApp number (pick the country code on the left).',
  },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
};

const QuoteContactForm = ({ serviceCount, onSubmit }: QuoteContactFormProps) => {
  const { language, t } = useLanguage();
  const whatsappId = useId();
  // Empieza en México; quien ve la página en inglés suele ser de Estados Unidos o Canadá.
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<QuoteContact>({
    resolver: zodResolver(quoteContactSchema),
    defaultValues: { ...EMPTY_QUOTE_CONTACT, countryCode: language === 'en' ? '+1' : '+52' },
  });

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

          <div className="field">
            <label htmlFor={whatsappId}>WhatsApp</label>
            <div className="quote-contact__phone">
              <select aria-label={t(TEXT.countryCode)} {...register('countryCode')}>
                {COUNTRY_CODES.map((code) => (
                  <option key={code} value={code}>
                    {t(COUNTRY_CODE_LABELS[code])}
                  </option>
                ))}
              </select>
              <input
                autoComplete="tel-national"
                id={whatsappId}
                placeholder={t(TEXT.whatsappPlaceholder)}
                type="tel"
                {...errorProps('whatsapp')}
                {...register('whatsapp')}
              />
            </div>
            {renderError('whatsapp')}
          </div>
        </div>
      </fieldset>

      <button className="button quote-contact__submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? t(TEXT.sending) : submitLabel}
      </button>
    </form>
  );
};

export default QuoteContactForm;
