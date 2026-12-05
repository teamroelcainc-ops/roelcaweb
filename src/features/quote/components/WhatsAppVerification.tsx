import { useState } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import { useLanguage } from '../../../shared/i18n/LanguageContext';
import type { BilingualText } from '../../../shared/i18n/language';
import { confirmSmsCode, sendSmsCode, smsErrorCode } from '../services/smsVerification';
import './WhatsAppVerification.css';

type WhatsAppVerificationProps = {
  /** El WhatsApp completo (+52…) o null si todavía no es un número válido. */
  phone: string | null;
  /** Número ya verificado (vacío si no). Si el visitante cambia el número, deja de valer. */
  verifiedPhone: string;
  onVerified: (phone: string, idToken: string) => void;
  /** El SMS no se pudo mandar por una falla del servicio: el visitante puede seguir sin verificar. */
  onUnavailable: () => void;
};

const BUTTON_ID = 'quote-verify-sms';

const TEXT = {
  verify: { es: 'Verificar', en: 'Verify' },
  sending: { es: 'Enviando código…', en: 'Sending code…' },
  hint: { es: 'Te mandamos un código por SMS a este número.', en: 'We will text a code to this number.' },
  codeLabel: { es: 'Código del SMS', en: 'Code from the text message' },
  confirm: { es: 'Confirmar', en: 'Confirm' },
  checking: { es: 'Confirmando…', en: 'Confirming…' },
  sentTo: { es: 'Escribe el código que te llegó por SMS al', en: 'Enter the code we texted to' },
  change: { es: 'Cambiar número o pedir otro código', en: 'Change number or get a new code' },
  verified: { es: 'WhatsApp verificado', en: 'WhatsApp verified' },
  fillPhone: { es: 'Escribe primero tu WhatsApp de 10 dígitos.', en: 'Enter your 10-digit WhatsApp number first.' },
} satisfies Record<string, BilingualText>;

const ERRORS: Record<string, BilingualText> = {
  'auth/invalid-phone-number': {
    es: 'Ese número no es válido. Revisa la lada y los 10 dígitos.',
    en: 'That number is not valid. Check the country code and the 10 digits.',
  },
  'auth/invalid-verification-code': { es: 'El código no coincide. Revisa el SMS.', en: 'The code does not match. Check the text message.' },
  'auth/code-expired': { es: 'El código venció. Pide uno nuevo.', en: 'The code expired. Request a new one.' },
  'auth/too-many-requests': { es: 'Hiciste muchos intentos. Espera unos minutos.', en: 'Too many attempts. Please wait a few minutes.' },
  'auth/captcha-check-failed': {
    es: 'No pudimos comprobar que no eres un robot. Recarga la página.',
    en: 'We could not verify you are not a robot. Reload the page.',
  },
};
const UNAVAILABLE: BilingualText = {
  es: 'Por ahora no pudimos mandar el SMS. Puedes enviar tu cotización por WhatsApp de todos modos.',
  en: 'We could not send the text right now. You can still send your quote via WhatsApp.',
};

/** Paso «Verificar»: código por SMS al WhatsApp que escribió el visitante. */
const WhatsAppVerification = ({ phone, verifiedPhone, onVerified, onUnavailable }: WhatsAppVerificationProps) => {
  const { t } = useLanguage();
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const isVerified = verifiedPhone !== '' && verifiedPhone === phone;

  const sendCode = async () => {
    if (!phone) {
      setMessage(t(TEXT.fillPhone));
      return;
    }
    setMessage('');
    setIsBusy(true);
    try {
      setConfirmation(await sendSmsCode(phone, BUTTON_ID));
      setCode('');
    } catch (error) {
      const known = ERRORS[smsErrorCode(error)];
      setMessage(t(known ?? UNAVAILABLE));
      if (!known) onUnavailable();
    } finally {
      setIsBusy(false);
    }
  };

  const confirmCode = async () => {
    if (!confirmation || !phone || code.length !== 6) return;
    setMessage('');
    setIsBusy(true);
    try {
      onVerified(phone, await confirmSmsCode(confirmation, code));
      setConfirmation(null);
    } catch (error) {
      setMessage(t(ERRORS[smsErrorCode(error)] ?? UNAVAILABLE));
    } finally {
      setIsBusy(false);
    }
  };

  const restart = () => {
    setConfirmation(null);
    setCode('');
    setMessage('');
  };

  if (isVerified) {
    return (
      <p className="wa-verify__ok" role="status">
        ✓ {t(TEXT.verified)} · {verifiedPhone}
      </p>
    );
  }

  return (
    <div className="wa-verify">
      {!confirmation ? (
        <div className="wa-verify__row">
          <button
            className="button button--ghost wa-verify__button"
            disabled={isBusy}
            id={BUTTON_ID}
            type="button"
            onClick={() => void sendCode()}
          >
            {isBusy ? t(TEXT.sending) : t(TEXT.verify)}
          </button>
          <span className="wa-verify__hint">{t(TEXT.hint)}</span>
        </div>
      ) : (
        <>
          <p className="wa-verify__hint">
            {t(TEXT.sentTo)} {phone}
          </p>
          <div className="wa-verify__row">
            <input
              aria-label={t(TEXT.codeLabel)}
              autoComplete="one-time-code"
              className="wa-verify__code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            />
            <button
              className="button wa-verify__button"
              disabled={isBusy || code.length !== 6}
              type="button"
              onClick={() => void confirmCode()}
            >
              {isBusy ? t(TEXT.checking) : t(TEXT.confirm)}
            </button>
          </div>
          <button className="wa-verify__link" disabled={isBusy} type="button" onClick={restart}>
            {t(TEXT.change)}
          </button>
        </>
      )}
      {message && (
        <p className="field__error" role="alert">
          {message}
        </p>
      )}
    </div>
  );
};

export default WhatsAppVerification;
