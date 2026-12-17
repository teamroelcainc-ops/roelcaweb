import type { ReactNode } from 'react';
import { useDialogs } from '../dialogs/DialogsContext';
import { useLanguage } from '../i18n/LanguageContext';
import { ACCEPT_LEGAL, READ_PRIVACY, READ_TERMS } from './legalTexts';
import './LegalConsent.css';

interface LegalConsentProps {
  /** La casilla ya conectada al formulario (`<input type="checkbox" {...register('acceptsLegal')} />`). */
  checkbox: ReactNode;
  /** El mensaje de error del formulario, si no se marcó. */
  error?: ReactNode;
}

/**
 * Casilla obligatoria «Leí y acepto el aviso de privacidad y los términos de uso», con las ligas a los dos
 * textos. Va en cada formulario donde el usuario deja sus datos (constancias, quejas y sugerencias).
 */
const LegalConsent = ({ checkbox, error }: LegalConsentProps) => {
  const { t } = useLanguage();
  const { openDialog } = useDialogs();

  return (
    <div className="legal-consent">
      <label className="legal-consent__label">
        {checkbox}
        <span>{t(ACCEPT_LEGAL)}</span>
      </label>
      <div className="legal-consent__links">
        <button className="link-button" onClick={() => openDialog('privacy')} type="button">
          {t(READ_PRIVACY)}
        </button>
        <button className="link-button" onClick={() => openDialog('terms')} type="button">
          {t(READ_TERMS)}
        </button>
      </div>
      {error}
    </div>
  );
};

export default LegalConsent;
