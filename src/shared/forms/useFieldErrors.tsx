import { useId } from 'react';
import type { ReactNode } from 'react';
import type { FieldErrors, FieldValues } from 'react-hook-form';
import { useLanguage } from '../i18n/LanguageContext';
import type { BilingualText } from '../i18n/language';

/** Para una clave de error que el formulario no tradujo (no debería pasar; mejor esto que nada). */
const UNKNOWN_ERROR: BilingualText = { es: 'Revisa este dato.', en: 'Check this field.' };

type FieldErrorAttributes = { 'aria-describedby'?: string; 'aria-invalid'?: true };

type FieldErrorsHelpers<Field extends string> = {
  /** Atributos que ligan el campo con su mensaje de error. Van en el <input>. */
  errorProps: (field: Field) => FieldErrorAttributes;
  /** El mensaje de error del campo, o nada si está bien. Va dentro de su <label>. */
  renderError: (field: Field) => ReactNode;
};

/** Los esquemas (Zod) dejan una clave en `message`; un campo sin error no trae nada. */
const messageKeyOf = (error: unknown): string | null => {
  if (typeof error !== 'object' || error === null || !('message' in error)) return null;
  return typeof error.message === 'string' ? error.message : null;
};

/**
 * Los mensajes de error de un formulario de React Hook Form, en el idioma de la página y ligados a su
 * campo para los lectores de pantalla. Cada formulario pasa sus errores y el texto de cada clave.
 */
export const useFieldErrors = <Values extends FieldValues>(
  errors: FieldErrors<Values>,
  messages: Readonly<Record<string, BilingualText>>,
): FieldErrorsHelpers<Extract<keyof Values, string>> => {
  const { t } = useLanguage();
  const fieldIdPrefix = useId();

  const errorOf = (field: Extract<keyof Values, string>): string | null => {
    const messageKey = messageKeyOf(errors[field]);
    return messageKey ? t(messages[messageKey] ?? UNKNOWN_ERROR) : null;
  };

  return {
    errorProps: (field) => (errorOf(field) ? { 'aria-describedby': `${fieldIdPrefix}-${field}`, 'aria-invalid': true } : {}),
    renderError: (field) => {
      const message = errorOf(field);

      return (
        message && (
          <span className="field__error" id={`${fieldIdPrefix}-${field}`}>
            {message}
          </span>
        )
      );
    },
  };
};
