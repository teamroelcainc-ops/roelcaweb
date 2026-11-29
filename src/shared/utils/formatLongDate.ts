import type { Language } from '../i18n/language';

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Fecha larga del encabezado: «Domingo 29 de noviembre de 2026» / «Sunday, November 29, 2026».
 * Igual que la página actual: en español sin la coma después del día de la semana.
 */
export const formatLongDate = (date: Date, language: Language): string => {
  if (language === 'en') {
    return capitalize(date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }));
  }

  return capitalize(date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', ''));
};
