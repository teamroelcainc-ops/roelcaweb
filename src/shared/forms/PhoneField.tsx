import type { ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { useLanguage } from '../i18n/LanguageContext';
import { COUNTRY_CODES } from './phone';
import './PhoneField.css';

type PhoneFieldProps = {
  id: string;
  label: string;
  placeholder: string;
  /** `register('countryCode')` del formulario. */
  country: UseFormRegisterReturn;
  /** `register('phone')` (o el campo que sea) del formulario. */
  phone: UseFormRegisterReturn;
  /** `errorProps(campo)`: liga el número con su mensaje de error. */
  errorAttributes?: Record<string, unknown>;
  /** `renderError(campo)`. */
  error: ReactNode;
  /** `field--on-light` en las ventanas de fondo claro. */
  className?: string;
};

const COUNTRY_LABEL = { es: 'Lada del país', en: 'Country code' };

/** Teléfono / WhatsApp: lada del país (+52 / +1) y los 10 dígitos en la misma línea. */
const PhoneField = ({ id, label, placeholder, country, phone, errorAttributes, error, className }: PhoneFieldProps) => {
  const { t } = useLanguage();

  return (
    <div className={className ? `field ${className}` : 'field'}>
      <label htmlFor={id}>{label}</label>
      <span className="phone-field__row">
        <select aria-label={t(COUNTRY_LABEL)} className="phone-field__country" {...country}>
          {COUNTRY_CODES.map((option) => (
            <option key={option.code} value={option.code}>
              {option.code} {t(option.label)}
            </option>
          ))}
        </select>
        <input autoComplete="tel-national" id={id} inputMode="tel" placeholder={placeholder} type="tel" {...errorAttributes} {...phone} />
      </span>
      {error}
    </div>
  );
};

export default PhoneField;
