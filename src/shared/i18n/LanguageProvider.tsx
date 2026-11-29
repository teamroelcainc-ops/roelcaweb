import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { LanguageContext } from './LanguageContext';
import type { LanguageContextValue } from './LanguageContext';
import { LANGUAGE_STORAGE_KEY, resolveLanguage, translate } from './language';
import type { Language } from './language';

type LanguageProviderProps = {
  children: ReactNode;
};

const readStoredLanguage = (): Language => {
  try {
    return resolveLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    // Sin almacenamiento (modo privado, bloqueado): español.
    return resolveLanguage(null);
  }
};

const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [language, setLanguage] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const changeLanguage = (nextLanguage: Language) => {
    setLanguage(nextLanguage);

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // Sin almacenamiento: el idioma vale solo para esta visita.
    }
  };

  const value: LanguageContextValue = {
    language,
    changeLanguage,
    t: (text) => translate(language, text),
  };

  return <LanguageContext value={value}>{children}</LanguageContext>;
};

export default LanguageProvider;
