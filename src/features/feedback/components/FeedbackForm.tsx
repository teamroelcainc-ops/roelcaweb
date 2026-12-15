import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import RadioPills from '../../../shared/components/RadioPills';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { COMPLAINT_SERVICE_TYPES, EMPTY_FEEDBACK, EVIDENCE_ACCEPT, FEEDBACK_TYPES, feedbackSchema } from '../feedbackSchema';
import type { Feedback, FeedbackType } from '../feedbackSchema';
import { submitFeedback } from '../services/feedbackService';
import { buildFeedbackFormData } from '../utils/feedbackFormData';
import './FeedbackForm.css';

type SentFeedback = { type: FeedbackType; folio: string; firstName: string };

const TYPE_LABELS: Record<FeedbackType, BilingualText> = {
  complaint: { es: 'Queja', en: 'Complaint' },
  suggestion: { es: 'Sugerencia', en: 'Suggestion' },
  compliment: { es: 'Felicitación', en: 'Compliment' },
};

const SERVICE_TYPE_LABELS: Record<(typeof COMPLAINT_SERVICE_TYPES)[number], BilingualText> = {
  Cruce: { es: 'Cruce', en: 'Crossing' },
  Flete: { es: 'Flete', en: 'Freight' },
  Movimiento: { es: 'Movimiento', en: 'Local move' },
  Otro: { es: 'Otro', en: 'Other' },
};

/** Lo que se le pregunta a cada quien, con el mismo tono de la página actual. */
const MESSAGE_PROMPTS: Record<FeedbackType, BilingualText> = {
  complaint: {
    es: 'Lamentamos mucho lo ocurrido y te agradecemos que nos lo digas. ¿Qué pasó?',
    en: 'We are very sorry about this, and thank you for telling us. What happened?',
  },
  suggestion: {
    es: '¡Gracias por ayudarnos a mejorar! ¿Qué te gustaría que mejoráramos o hiciéramos diferente?',
    en: 'Thanks for helping us improve! What would you like us to improve or do differently?',
  },
  compliment: {
    es: '¿A quién o qué te gustaría felicitar? Si recuerdas el nombre del operador o de quien te atendió, inclúyelo para que le llegue.',
    en: 'Who or what would you like to compliment? If you remember the name of the driver or the person who helped you, include it so it reaches them.',
  },
};

const TEXT = {
  intro: {
    es: '¡Gracias por escribirnos! Tu opinión nos importa mucho. ¿Qué te gustaría compartirnos?',
    en: 'Thanks for writing to us! Your opinion really matters to us. What would you like to share?',
  },
  type: { es: 'Tipo de mensaje', en: 'Message type' },
  contact: { es: 'Tu correo o WhatsApp (opcional)', en: 'Your email or WhatsApp (optional)' },
  contactHint: {
    es: 'Para contarte qué hicimos o agradecerte personalmente. Si lo dejas vacío, tu mensaje es anónimo.',
    en: 'So we can tell you what we did or thank you personally. Leave it empty and your message is anonymous.',
  },
  complaintIntro: {
    es: 'Con estos datos ubicamos tu operación y Gerencia te contacta directamente.',
    en: 'With these details we can find your shipment and Management will contact you directly.',
  },
  contactGroup: { es: 'Contacto', en: 'Contact' },
  name: { es: 'Nombre', en: 'Name' },
  company: { es: 'Empresa / cliente', en: 'Company / customer' },
  phone: { es: 'Teléfono / WhatsApp', en: 'Phone / WhatsApp' },
  phonePlaceholder: { es: '10 dígitos', en: '10 digits' },
  email: { es: 'Correo', en: 'Email' },
  shipmentGroup: { es: 'Tu operación', en: 'Your shipment' },
  reference: { es: 'Número de referencia', en: 'Reference number' },
  serviceDate: { es: 'Fecha del servicio', en: 'Service date' },
  trailerNumber: { es: 'Número de caja / remolque', en: 'Trailer number' },
  serviceType: { es: 'Tipo de servicio', en: 'Service type' },
  select: { es: 'Selecciona', en: 'Select' },
  shipmentHint: {
    es: 'Si no tienes la referencia, con la fecha y el número de caja la encontramos.',
    en: "If you don't have the reference, we can find it with the date and trailer number.",
  },
  evidence: { es: 'Fotos o documentos (opcional)', en: 'Photos or documents (optional)' },
  privacy: {
    es: 'Roelca usa tus datos para responder tu solicitud y contactarte. Al enviar aceptas el aviso de privacidad y los términos de uso, al pie de la página.',
    en: 'Roelca uses your data to respond to your request and contact you. By sending you accept the privacy notice and the terms of use, at the bottom of the page.',
  },
  send: { es: 'Enviar', en: 'Send' },
  sendComplaint: { es: 'Enviar queja', en: 'Send complaint' },
  sending: { es: 'Enviando…', en: 'Sending…' },
  failed: {
    es: 'No pudimos enviar tu mensaje. Intenta de nuevo o escríbenos por WhatsApp al +52 867 196 4690.',
    en: 'We could not send your message. Try again or message us on WhatsApp at +52 867 196 4690.',
  },
} satisfies Record<string, BilingualText>;

/** Texto de cada clave de error de feedbackSchema. */
const ERROR_MESSAGES: Record<string, BilingualText> = {
  messageRequired: { es: 'Escribe tu mensaje.', en: 'Write your message.' },
  contactInvalid: {
    es: 'Escribe un correo o un WhatsApp de 10 dígitos, o déjalo vacío.',
    en: 'Enter an email or a 10-digit WhatsApp number, or leave it empty.',
  },
  nameRequired: { es: 'Escribe tu nombre.', en: 'Enter your name.' },
  companyRequired: { es: 'Escribe tu empresa.', en: 'Enter your company.' },
  phoneRequired: { es: 'Escribe tu teléfono.', en: 'Enter your phone number.' },
  phoneInvalid: { es: 'El teléfono lleva al menos 10 dígitos.', en: 'The phone number needs at least 10 digits.' },
  emailRequired: { es: 'Escribe tu correo.', en: 'Enter your email.' },
  emailInvalid: { es: 'Revisa el correo: le falta algo.', en: 'Check the email address: something is missing.' },
  evidenceTooMany: { es: 'Adjunta hasta 5 archivos.', en: 'Attach up to 5 files.' },
  evidenceType: { es: 'Solo fotos (JPG, PNG, WEBP, HEIC) o PDF.', en: 'Only photos (JPG, PNG, WEBP, HEIC) or PDF.' },
  evidenceTooLarge: { es: 'Cada archivo debe pesar menos de 6 MB.', en: 'Each file must be under 6 MB.' },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
};

const sentMessage = (sent: SentFeedback, isEnglish: boolean): string => {
  if (sent.type === 'complaint') {
    return isEnglish
      ? `Thank you, ${sent.firstName}. We received your complaint, reference ${sent.folio}. Management already has it and will contact you to follow up as soon as possible. Thank you for trusting us with this; it helps us improve.`
      : `Gracias, ${sent.firstName}. Recibimos tu queja con folio ${sent.folio}. Gerencia ya la tiene y te contactará para darle seguimiento lo antes posible. Te agradecemos la confianza de decírnoslo: nos ayuda a mejorar.`;
  }

  if (sent.type === 'suggestion') {
    return isEnglish
      ? `Thank you so much! Your suggestion is already with Management (reference ${sent.folio}). Ideas like yours are what help us grow. 🙌`
      : `¡Muchas gracias! Tu sugerencia ya está en manos de Gerencia (folio ${sent.folio}). Ideas como la tuya son las que nos hacen crecer. 🙌`;
  }

  return isEnglish
    ? `Thank you so much! Your compliment will reach the whole team (reference ${sent.folio}). Messages like yours remind us why we do what we do. 💛`
    : `¡Mil gracias! Tu felicitación le llegará a todo el equipo (folio ${sent.folio}). Mensajes como el tuyo nos recuerdan por qué hacemos lo que hacemos. 💛`;
};

const FeedbackForm = () => {
  const { language, t } = useLanguage();
  const [sent, setSent] = useState<SentFeedback | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Feedback>({ resolver: zodResolver(feedbackSchema), defaultValues: EMPTY_FEEDBACK });

  const type = useWatch({ control, name: 'type' });
  const isComplaint = type === 'complaint';

  const { errorProps, renderError } = useFieldErrors(errors, ERROR_MESSAGES);

  const sendFeedback = async (feedback: Feedback) => {
    setHasFailed(false);

    try {
      const folio = await submitFeedback(buildFeedbackFormData(feedback, language));
      setSent({ type: feedback.type, folio, firstName: feedback.name.split(' ')[0] ?? '' });
    } catch {
      // Los datos se quedan en el formulario para que pueda intentar de nuevo.
      setHasFailed(true);
    }
  };

  if (sent) {
    return (
      <p className="feedback-form__sent" role="status">
        {sentMessage(sent, language === 'en')}
      </p>
    );
  }

  return (
    <form className="feedback-form" noValidate onSubmit={handleSubmit(sendFeedback)}>
      <p className="feedback-form__intro">{t(TEXT.intro)}</p>

      <fieldset className="feedback-form__group" disabled={isSubmitting}>
        <RadioPills
          legend={t(TEXT.type)}
          options={FEEDBACK_TYPES.map((option) => ({ value: option, label: t(TYPE_LABELS[option]) }))}
          registration={register('type')}
        />

        <label className="field field--on-light">
          {t(MESSAGE_PROMPTS[type])}
          <textarea maxLength={3000} rows={4} {...errorProps('message')} {...register('message')} />
          {renderError('message')}
        </label>

        {!isComplaint && (
          <label className="field field--on-light">
            {t(TEXT.contact)}
            <input autoComplete="email" {...errorProps('contact')} {...register('contact')} />
            <span className="feedback-form__hint">{t(TEXT.contactHint)}</span>
            {renderError('contact')}
          </label>
        )}

        {isComplaint && (
          <>
            <p className="feedback-form__hint">{t(TEXT.complaintIntro)}</p>

            <h3 className="feedback-form__heading">{t(TEXT.contactGroup)}</h3>
            <div className="form-row">
              <label className="field field--on-light">
                {t(TEXT.name)}
                <input autoComplete="name" {...errorProps('name')} {...register('name')} />
                {renderError('name')}
              </label>
              <label className="field field--on-light">
                {t(TEXT.company)}
                <input autoComplete="organization" {...errorProps('company')} {...register('company')} />
                {renderError('company')}
              </label>
            </div>
            <div className="form-row">
              <label className="field field--on-light">
                {t(TEXT.phone)}
                <input
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder={t(TEXT.phonePlaceholder)}
                  {...errorProps('phone')}
                  {...register('phone')}
                />
                {renderError('phone')}
              </label>
              <label className="field field--on-light">
                {t(TEXT.email)}
                <input autoComplete="email" type="email" {...errorProps('email')} {...register('email')} />
                {renderError('email')}
              </label>
            </div>

            <h3 className="feedback-form__heading">{t(TEXT.shipmentGroup)}</h3>
            <div className="form-row">
              <label className="field field--on-light">
                {t(TEXT.reference)}
                <input placeholder="TR-123456-001" {...register('reference')} />
              </label>
              <label className="field field--on-light">
                {t(TEXT.serviceDate)}
                <input type="date" {...register('serviceDate')} />
              </label>
            </div>
            <div className="form-row">
              <label className="field field--on-light">
                {t(TEXT.trailerNumber)}
                <input placeholder="53210" {...register('trailerNumber')} />
              </label>
              <label className="field field--on-light">
                {t(TEXT.serviceType)}
                <select {...register('serviceType')}>
                  <option value="">{t(TEXT.select)}</option>
                  {COMPLAINT_SERVICE_TYPES.map((serviceType) => (
                    <option key={serviceType} value={serviceType}>
                      {t(SERVICE_TYPE_LABELS[serviceType])}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="feedback-form__hint">{t(TEXT.shipmentHint)}</p>

            <label className="field field--on-light">
              {t(TEXT.evidence)}
              <input
                accept={EVIDENCE_ACCEPT}
                multiple
                onChange={(event) => setValue('evidence', Array.from(event.target.files ?? []), { shouldValidate: true })}
                type="file"
                {...errorProps('evidence')}
              />
              {renderError('evidence')}
            </label>
          </>
        )}
      </fieldset>

      <p className="feedback-form__hint">{t(TEXT.privacy)}</p>

      <button className="button feedback-form__submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? t(TEXT.sending) : t(isComplaint ? TEXT.sendComplaint : TEXT.send)}
      </button>

      <p aria-live="polite" className="feedback-form__failed">
        {hasFailed && t(TEXT.failed)}
      </p>
    </form>
  );
};

export default FeedbackForm;
