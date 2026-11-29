import { describe, expect, it } from 'vitest';
import { isLanguage, resolveLanguage, translate } from './language';

describe('idioma del sitio', () => {
  it('acepta solo español e inglés', () => {
    expect(isLanguage('es')).toBe(true);
    expect(isLanguage('en')).toBe(true);
    expect(isLanguage('fr')).toBe(false);
    expect(isLanguage(null)).toBe(false);
  });

  it('usa el idioma guardado y cae a español si no hay o no sirve', () => {
    expect(resolveLanguage('en')).toBe('en');
    expect(resolveLanguage(null)).toBe('es');
    expect(resolveLanguage('EN')).toBe('es');
  });

  it('entrega el texto del idioma pedido', () => {
    const greeting = { es: 'Hola', en: 'Hello' };
    expect(translate('es', greeting)).toBe('Hola');
    expect(translate('en', greeting)).toBe('Hello');
  });
});
