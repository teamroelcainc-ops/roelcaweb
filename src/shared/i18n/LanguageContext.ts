import { createContext, useContext } from 'react';
import type { BilingualText, Language } from './language';

export type LanguageContextValue = {
  language: Language;
  changeLanguage: (language: Language) => void;
  /** Devuelve el texto en el idioma activo. */
  t: (text: BilingualText) => string;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export const useLanguage = (): LanguageContextValue => {
  const value = useContext(LanguageContext);

  if (!value) {
    throw new Error('useLanguage se usa dentro de <LanguageProvider>.');
  }

  return value;
};
