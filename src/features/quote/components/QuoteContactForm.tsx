import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import PhoneField from '../../../shared/forms/PhoneField';
import { nationalDigits } from '../../../shared/forms/phone';
import WhatsAppVerification from './WhatsAppVerification';
import { EMPTY_QUOTE_CONTACT, quoteContactSchema } from '../contactSchema';
import type { QuoteContact } from '../contactSchema';
import './QuoteContactForm.css';

type QuoteContactFormProps = {
  serviceCount: number;
  /**
   * Envía la cotización con la credencial del SMS (vacía si el SMS no estuvo disponible). El formulario queda
   * bloqueado hasta que termina; quien lo usa lo retira al terminar.
   */
  onSubmit: (contact: QuoteContact, smsToken: string) => Promise<void>;
};

const TEXT = {
  legend: { es: 'Tus datos', en: 'Your details' },
  name: { es: 'Nombre', en: 'Name' },
  company: { es: 'Empresa', en: 'Company' },
  email: { es: 'Correo (opcional)', en: 'Email (optional)' },
  emailPlaceholder: { es: 'Si también la quieres por correo', en: 'If you also want it by email' },
  whatsappPlaceholder: { es: '10 dígitos', en: '10 digits' },
  submit: { es: 'Cotizar por WhatsApp', en: 'Quote via WhatsApp' },
  verifyFirst: { es: 'Verifica tu WhatsApp para cotizar.', en: 'Verify your WhatsApp to get a quote.' },
  services: { es: 'servicios', en: 'services' },
  sending: { es: 'Enviando…', en: 'Sending…' },
} satisfies Record<string, BilingualText>;

/** Texto de cada clave de error de quoteContactSchema. */
const ERROR_MESSAGES: Record<string, BilingualText> = {
  nameRequired: { es: 'Escribe tu nombre.', en: 'Enter your name.' },
  emailInvalid: { es: 'Revisa el correo: le falta algo.', en: 'Check the email address: something is missing.' },
  whatsappRequired: { es: 'Escribe tu WhatsApp.', en: 'Enter your WhatsApp number.' },
  whatsappInvalid: {
    es: 'El WhatsApp lleva 10 dígitos (sin la lada).',
    en: 'The WhatsApp number needs 10 digits (without the country code).',
  },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
};

const QuoteContactForm = ({ serviceCount, onSubmit }: QuoteContactFormProps) => {
  const { t } = useLanguage();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
  } = useForm<QuoteContact>({ resolver: zodResolver(quoteContactSchema), defaultValues: EMPTY_QUOTE_CONTACT });
  const [verified, setVerified] = useState({ phone: '', token: '' });
  const [isSmsUnavailable, setIsSmsUnavailable] = useState(false);

  const [whatsapp, countryCode] = useWatch({ control, name: ['whatsapp', 'countryCode'] });
  const digits = nationalDigits(whatsapp, countryCode);
  const phone = digits ? `${countryCode}${digits}` : null;
  const isVerified = verified.phone !== '' && verified.phone === phone;
  const canSubmit = isVerified || isSmsUnavailable;

  const submitLabel = serviceCount > 1 ? `${t(TEXT.submit)} (${serviceCount} ${t(TEXT.services)})` : t(TEXT.submit);

  const { errorProps, renderError } = useFieldErrors(errors, ERROR_MESSAGES);

  return (
    <form className="quote-contact" noValidate onSubmit={handleSubmit((contact) => onSubmit(contact, isVerified ? verified.token : ''))}>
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
          {/* WhatsApp y su paso «Verificar» van juntos: en celular el correo queda después. */}
          <div className="quote-contact__phone-column">
            <PhoneField
              country={register('countryCode')}
              error={renderError('whatsapp')}
              errorAttributes={errorProps('whatsapp')}
              id="quote-whatsapp"
              label="WhatsApp"
              phone={register('whatsapp')}
              placeholder={t(TEXT.whatsappPlaceholder)}
            />
            <WhatsAppVerification
              phone={phone}
              verifiedPhone={verified.phone}
              onUnavailable={() => setIsSmsUnavailable(true)}
              onVerified={(verifiedPhone, token) => setVerified({ phone: verifiedPhone, token })}
            />
          </div>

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
        </div>
      </fieldset>

      {!canSubmit && <p className="quote-contact__hint">{t(TEXT.verifyFirst)}</p>}
      <button className="button button--whatsapp quote-contact__submit" disabled={isSubmitting || !canSubmit} type="submit">
        {isSubmitting ? t(TEXT.sending) : submitLabel}
      </button>
    </form>
  );
};

export default QuoteContactForm;
