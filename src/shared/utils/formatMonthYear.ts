import type { Language } from '../i18n/language';

/**
 * «noviembre de 2026» / «November 2026» a partir de una fecha AAAA-MM-DD.
 * Se arma al mediodía local para que la zona horaria no la mueva al día (o al mes) anterior.
 */
export const formatMonthYear = (isoDate: string, language: Language): string => {
  const date = new Date(`${isoDate}T12:00`);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString(language === 'en' ? 'en-US' : 'es-MX', { month: 'long', year: 'numeric' });
};
