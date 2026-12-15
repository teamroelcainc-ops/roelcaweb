import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import RadioPills from '../../../shared/components/RadioPills';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { CERTIFICATE_TYPES, COMMERCIAL_RELATIONSHIPS, EMPTY_CERTIFICATE_REQUEST, certificateSchema } from '../certificateSchema';
import type { CertificateRequestForm, CertificateType } from '../certificateSchema';
import { submitCertificateRequest } from '../services/certificateService';
import { buildCertificateRequest } from '../utils/certificateRequest';
import './CertificateForm.css';

type SentRequest = { type: CertificateType; contact: string };

const TYPE_LABELS: Record<CertificateType, BilingualText> = {
  employment: { es: 'Laboral', en: 'Employment' },
  commercial: { es: 'Comercial', en: 'Commercial' },
};

const RELATIONSHIP_LABELS: Record<(typeof COMMERCIAL_RELATIONSHIPS)[number], BilingualText> = {
  Cliente: { es: 'Cliente', en: 'Customer' },
  Proveedor: { es: 'Proveedor', en: 'Supplier' },
};

const TEXT = {
  type: { es: '¿Qué constancia necesitas?', en: 'Which letter do you need?' },
  requester: { es: '¿Cuál es tu nombre y de qué empresa nos escribes?', en: 'What is your name and which company are you writing from?' },
  employmentSubject: { es: '¿Cuál es el nombre completo de la persona?', en: "What is the person's full name?" },
  commercialSubject: {
    es: '¿Cuál es la razón social o el RFC de la empresa?',
    en: "What is the company's legal name or RFC (tax ID)?",
  },
  employmentDeclared: {
    es: '¿Qué puesto y en qué periodo te dijo que trabajó con nosotros?',
    en: 'What position and period did they tell you they worked with us?',
  },
  commercialDeclared: { es: '¿Qué relación te dijo que tuvo con nosotros?', en: 'What relationship did they tell you they had with us?' },
  contact: { es: '¿A qué correo o WhatsApp te enviamos la respuesta?', en: 'What email or WhatsApp should we send the answer to?' },
  privacy: {
    es: 'Roelca usa tus datos para responder tu solicitud y contactarte. Al enviar aceptas el aviso de privacidad y los términos de uso, al pie de la página.',
    en: 'Roelca uses your data to respond to your request and contact you. By sending you accept the privacy notice and the terms of use, at the bottom of the page.',
  },
  send: { es: 'Solicitar constancia', en: 'Request letter' },
  sending: { es: 'Enviando…', en: 'Sending…' },
  failed: {
    es: 'No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp al +52 867 196 4690.',
    en: 'We could not send your request. Try again or message us on WhatsApp at +52 867 196 4690.',
  },
} satisfies Record<string, BilingualText>;

/** Texto de cada clave de error de certificateSchema. */
const ERROR_MESSAGES: Record<string, BilingualText> = {
  requesterRequired: { es: 'Escribe tu nombre y tu empresa.', en: 'Enter your name and company.' },
  subjectRequired: { es: 'Escribe de quién es la constancia.', en: 'Enter who the letter is about.' },
  declaredRequired: { es: 'Falta este dato.', en: 'This is required.' },
  contactRequired: { es: 'Escribe a dónde te respondemos.', en: 'Enter where we should reply.' },
  contactInvalid: { es: 'Escribe un correo o un WhatsApp de 10 dígitos.', en: 'Enter an email or a 10-digit WhatsApp number.' },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
};

/** Igual que la página actual: se agradece, pero no se confirma que la relación exista. */
const sentMessage = (sent: SentRequest, isEnglish: boolean): string => {
  if (sent.type === 'employment') {
    return isEnglish
      ? `Thank you. Human Resources will review the information and, if there was an employment relationship, will send a letter to ${sent.contact}.`
      : `Gracias. Recursos Humanos revisará la información y, de haber existido una relación laboral, te enviará una constancia a ${sent.contact}.`;
  }

  return isEnglish
    ? `Thank you. Our administration team will review the information and, if there was a business relationship, will send a letter to ${sent.contact}.`
    : `Gracias. Nuestro equipo de administración revisará la información y, de haber existido una relación comercial, te enviará una constancia a ${sent.contact}.`;
};

const CertificateForm = () => {
  const { language, t } = useLanguage();
  const [sent, setSent] = useState<SentRequest | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CertificateRequestForm>({ resolver: zodResolver(certificateSchema), defaultValues: EMPTY_CERTIFICATE_REQUEST });

  const type = useWatch({ control, name: 'type' });
  const isEmployment = type === 'employment';

  const { errorProps, renderError } = useFieldErrors(errors, ERROR_MESSAGES);

  const sendRequest = async (certificate: CertificateRequestForm) => {
    setHasFailed(false);

    try {
      await submitCertificateRequest(buildCertificateRequest(certificate, language));
      setSent({ type: certificate.type, contact: certificate.contact });
    } catch {
      // Los datos se quedan en el formulario para que pueda intentar de nuevo.
      setHasFailed(true);
    }
  };

  if (sent) {
    return (
      <p className="certificate-form__sent" role="status">
        {sentMessage(sent, language === 'en')}
      </p>
    );
  }

  return (
    <form className="certificate-form" noValidate onSubmit={handleSubmit(sendRequest)}>
      <fieldset className="certificate-form__group" disabled={isSubmitting}>
        <RadioPills
          legend={t(TEXT.type)}
          options={CERTIFICATE_TYPES.map((option) => ({ value: option, label: t(TYPE_LABELS[option]) }))}
          // Lo declarado no significa lo mismo en cada tipo: al cambiar, se borra.
          registration={register('type', { onChange: () => setValue('declared', '') })}
        />

        <label className="field field--on-light">
          {t(TEXT.requester)}
          <input autoComplete="name" {...errorProps('requester')} {...register('requester')} />
          {renderError('requester')}
        </label>

        <label className="field field--on-light">
          {t(isEmployment ? TEXT.employmentSubject : TEXT.commercialSubject)}
          <input {...errorProps('subject')} {...register('subject')} />
          {renderError('subject')}
        </label>

        {isEmployment ? (
          <label className="field field--on-light">
            {t(TEXT.employmentDeclared)}
            <input {...errorProps('declared')} {...register('declared')} />
            {renderError('declared')}
          </label>
        ) : (
          <div className="certificate-form__relationship">
            <RadioPills
              legend={t(TEXT.commercialDeclared)}
              options={COMMERCIAL_RELATIONSHIPS.map((option) => ({ value: option, label: t(RELATIONSHIP_LABELS[option]) }))}
              registration={register('declared')}
            />
            {renderError('declared')}
          </div>
        )}

        <label className="field field--on-light">
          {t(TEXT.contact)}
          <input autoComplete="email" {...errorProps('contact')} {...register('contact')} />
          {renderError('contact')}
        </label>
      </fieldset>

      <p className="certificate-form__hint">{t(TEXT.privacy)}</p>

      <button className="button certificate-form__submit" disabled={isSubmitting} type="submit">
        {t(isSubmitting ? TEXT.sending : TEXT.send)}
      </button>

      <p aria-live="polite" className="certificate-form__failed">
        {hasFailed && t(TEXT.failed)}
      </p>
    </form>
  );
};

export default CertificateForm;
