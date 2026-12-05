import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useDialogs } from '../../../shared/dialogs/DialogsContext';
import PhoneField from '../../../shared/forms/PhoneField';
import { useFieldErrors } from '../../../shared/forms/useFieldErrors';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { EMPTY_JOB_APPLICATION, RESUME_ACCEPT, jobApplicationSchema } from '../applicationSchema';
import type { JobApplication } from '../applicationSchema';
import { submitJobApplication } from '../services/jobsService';
import { buildApplicationFormData } from '../utils/applicationFormData';
import { DRIVER_DOCUMENTS, GENERAL_POOL_POSITION, VACANCIES, isDriverPosition } from '../vacancies';
import './JobApplicationForm.css';

type JobApplicationFormProps = {
  /** Puesto con el que abre el formulario (la vacante elegida o la bolsa general). */
  initialPosition: string;
};

type SubmitOutcome = { status: 'received'; folio: string } | { status: 'failed' };

const TEXT = {
  heading: { es: 'Envía tu solicitud', en: 'Send your application' },
  hint: {
    es: '¿No ves tu vacante? Envía tu currículum a la bolsa general y te contactamos cuando se abra un puesto para ti.',
    en: "Don't see your position? Send your résumé to our general pool and we'll contact you when a fitting position opens.",
  },
  position: { es: 'Puesto', en: 'Position' },
  generalPool: { es: 'Bolsa general (otro puesto)', en: 'General pool (other position)' },
  fullName: { es: 'Nombre completo', en: 'Full name' },
  phone: { es: 'Teléfono / WhatsApp', en: 'Phone / WhatsApp' },
  phonePlaceholder: { es: '10 dígitos', en: '10 digits' },
  email: { es: 'Correo', en: 'Email' },
  city: { es: 'Ciudad donde vives', en: 'City where you live' },
  cityPlaceholder: { es: 'Ej. Nuevo Laredo', en: 'e.g. Nuevo Laredo' },
  driverDocuments: { es: 'Documentos de operador', en: 'Driver documents' },
  resume: { es: 'Currículum (PDF, Word o foto)', en: 'Résumé (PDF, Word or photo)' },
  about: { es: 'Cuéntanos de ti', en: 'Tell us about yourself' },
  aboutPlaceholder: {
    es: 'Experiencia, disponibilidad, cuándo puedes empezar',
    en: 'Experience, availability, when you can start',
  },
  privacy: { es: 'Leí y acepto el aviso de privacidad.', en: 'I have read and accept the privacy notice.' },
  readPrivacy: { es: 'Leer el aviso de privacidad', en: 'Read the privacy notice' },
  submit: { es: 'Enviar solicitud', en: 'Submit application' },
  sending: { es: 'Enviando…', en: 'Sending…' },
  receivedHint: {
    es: 'Recursos Humanos revisa tu solicitud y te contacta.',
    en: 'Human Resources will review your application and contact you.',
  },
  failed: {
    es: 'No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos por WhatsApp al +52 867 196 4690.',
    en: 'We could not send your application. Try again or message us on WhatsApp at +52 867 196 4690.',
  },
} satisfies Record<string, BilingualText>;

/** Texto de cada clave de error de jobApplicationSchema. */
const ERROR_MESSAGES: Record<string, BilingualText> = {
  positionRequired: { es: 'Elige un puesto.', en: 'Choose a position.' },
  nameRequired: { es: 'Escribe tu nombre completo.', en: 'Enter your full name.' },
  phoneRequired: { es: 'Escribe tu teléfono.', en: 'Enter your phone number.' },
  phoneInvalid: { es: 'El teléfono lleva 10 dígitos (sin la lada).', en: 'The phone number needs 10 digits (without the country code).' },
  emailInvalid: { es: 'Revisa el correo: le falta algo.', en: 'Check the email address: something is missing.' },
  resumeType: {
    es: 'El currículum debe ser PDF, Word o una foto (JPG o PNG).',
    en: 'Your résumé must be a PDF, Word file or photo (JPG or PNG).',
  },
  resumeTooLarge: { es: 'El currículum debe pesar menos de 8 MB.', en: 'Your résumé must be under 8 MB.' },
  privacyRequired: { es: 'Para enviar, acepta el aviso de privacidad.', en: 'To submit, accept the privacy notice.' },
  tooLong: { es: 'Es demasiado largo.', en: 'This is too long.' },
};

const JobApplicationForm = ({ initialPosition }: JobApplicationFormProps) => {
  const { language, t } = useLanguage();
  const { openDialog } = useDialogs();
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);
  /** Cambia en cada envío correcto: es la key del campo de archivo, que no se puede vaciar de otra forma. */
  const [sentCount, setSentCount] = useState(0);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<JobApplication>({
    resolver: zodResolver(jobApplicationSchema),
    defaultValues: { ...EMPTY_JOB_APPLICATION, position: initialPosition },
  });

  const position = useWatch({ control, name: 'position' });
  const asksDriverDocuments = isDriverPosition(position);

  const { errorProps, renderError } = useFieldErrors(errors, ERROR_MESSAGES);

  const sendApplication = async (application: JobApplication) => {
    try {
      const folio = await submitJobApplication(buildApplicationFormData(application, language));
      setOutcome({ status: 'received', folio });
      reset({ ...EMPTY_JOB_APPLICATION, position: GENERAL_POOL_POSITION });
      setSentCount((count) => count + 1);
    } catch {
      // Los datos se quedan en el formulario para que pueda intentar de nuevo.
      setOutcome({ status: 'failed' });
    }
  };

  const receivedTitle =
    outcome?.status === 'received'
      ? language === 'en'
        ? `Application ${outcome.folio} received`
        : `Solicitud ${outcome.folio} recibida`
      : '';

  return (
    <div className="job-application">
      <h3 className="job-application__heading">{t(TEXT.heading)}</h3>
      <p className="job-application__hint">{t(TEXT.hint)}</p>

      <form noValidate onSubmit={handleSubmit(sendApplication)}>
        <fieldset className="job-application__fields" disabled={isSubmitting}>
          <label className="field">
            {t(TEXT.position)}
            <select {...errorProps('position')} {...register('position')}>
              {VACANCIES.map((vacancy) => (
                <option key={vacancy.id} value={vacancy.position.es}>
                  {t(vacancy.position)}
                </option>
              ))}
              <option value={GENERAL_POOL_POSITION}>{t(TEXT.generalPool)}</option>
            </select>
            {renderError('position')}
          </label>

          <div className="form-row">
            <label className="field">
              {t(TEXT.fullName)}
              <input autoComplete="name" {...errorProps('fullName')} {...register('fullName')} />
              {renderError('fullName')}
            </label>
            <PhoneField
              country={register('countryCode')}
              error={renderError('phone')}
              errorAttributes={errorProps('phone')}
              id="job-phone"
              label={t(TEXT.phone)}
              phone={register('phone')}
              placeholder={t(TEXT.phonePlaceholder)}
            />
          </div>

          <div className="form-row">
            <label className="field">
              {t(TEXT.email)}
              <input autoComplete="email" type="email" {...errorProps('email')} {...register('email')} />
              {renderError('email')}
            </label>
            <label className="field">
              {t(TEXT.city)}
              <input placeholder={t(TEXT.cityPlaceholder)} {...errorProps('city')} {...register('city')} />
              {renderError('city')}
            </label>
          </div>

          {asksDriverDocuments && (
            <fieldset className="job-application__documents">
              <legend>{t(TEXT.driverDocuments)}</legend>
              {DRIVER_DOCUMENTS.map((document) => (
                <label className="job-application__document" key={document.value}>
                  <input type="checkbox" value={document.value} {...register('driverDocuments')} />
                  <span>{t(document.label)}</span>
                </label>
              ))}
            </fieldset>
          )}

          <label className="field">
            {t(TEXT.resume)}
            <input
              accept={RESUME_ACCEPT}
              key={sentCount}
              onChange={(event) => setValue('resume', event.target.files?.[0] ?? null, { shouldValidate: true })}
              type="file"
              {...errorProps('resume')}
            />
            {renderError('resume')}
          </label>

          <label className="field">
            {t(TEXT.about)}
            <textarea placeholder={t(TEXT.aboutPlaceholder)} rows={3} {...errorProps('about')} {...register('about')} />
            {renderError('about')}
          </label>

          <label className="job-application__privacy">
            <input type="checkbox" {...errorProps('acceptsPrivacy')} {...register('acceptsPrivacy')} />
            <span>{t(TEXT.privacy)}</span>
          </label>
          <button className="link-button job-application__read-privacy" onClick={() => openDialog('privacy')} type="button">
            {t(TEXT.readPrivacy)}
          </button>
          {renderError('acceptsPrivacy')}
        </fieldset>

        <button className="button job-application__submit" disabled={isSubmitting} type="submit">
          {t(isSubmitting ? TEXT.sending : TEXT.submit)}
        </button>
      </form>

      <div aria-live="polite">
        {outcome?.status === 'received' && (
          <div className="job-application__result">
            <p className="job-application__result-title">{receivedTitle}</p>
            <p className="job-application__hint">{t(TEXT.receivedHint)}</p>
          </div>
        )}
        {outcome?.status === 'failed' && <p className="job-application__result">{t(TEXT.failed)}</p>}
      </div>
    </div>
  );
};

export default JobApplicationForm;
