// Idioma del sitio (español / inglés). Lógica pura: sin React ni navegador, para poder probarla.
// Misma regla que la página actual: manda lo que la persona eligió antes (clave `rl-lang`); si no hay
// nada guardado, español.

export const LANGUAGES = ['es', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

export type BilingualText = Record<Language, string>;

export const DEFAULT_LANGUAGE: Language = 'es';

/** Clave de localStorage de la página actual: se conserva para no perder la elección de cada visitante. */
export const LANGUAGE_STORAGE_KEY = 'rl-lang';

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && LANGUAGES.some((language) => language === value);

/** El idioma guardado si es válido; si no, español. */
export const resolveLanguage = (storedValue: unknown): Language => (isLanguage(storedValue) ? storedValue : DEFAULT_LANGUAGE);

export const translate = (language: Language, text: BilingualText): string => text[language];
