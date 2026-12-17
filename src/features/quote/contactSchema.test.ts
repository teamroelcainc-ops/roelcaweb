import { describe, expect, it } from 'vitest';
import { quoteContactSchema } from './contactSchema';

const valid = { name: ' Ana Pérez ', company: '', email: ' ana@empresa.com ', whatsapp: '867 196 4690', acceptsLegal: true };

const firstError = (input: unknown): string | undefined => {
  const result = quoteContactSchema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
};

describe('datos de contacto de la cotización', () => {
  it('acepta datos correctos y quita los espacios de los extremos', () => {
    expect(quoteContactSchema.parse(valid)).toEqual({
      name: 'Ana Pérez',
      company: '',
      email: 'ana@empresa.com',
      whatsapp: '867 196 4690',
      acceptsLegal: true,
    });
  });

  it('la empresa es opcional; nombre, correo y WhatsApp no', () => {
    expect(firstError({ ...valid, name: '   ' })).toBe('nameRequired');
    expect(firstError({ ...valid, email: '' })).toBe('emailRequired');
    expect(firstError({ ...valid, whatsapp: '' })).toBe('whatsappRequired');
  });

  it('rechaza un correo mal escrito', () => {
    expect(firstError({ ...valid, email: 'ana@empresa' })).toBe('emailInvalid');
    expect(firstError({ ...valid, email: 'ana empresa.com' })).toBe('emailInvalid');
  });

  it('WhatsApp: al menos 10 dígitos, con o sin lada, espacios o guiones', () => {
    expect(firstError({ ...valid, whatsapp: '867196' })).toBe('whatsappInvalid');
    expect(firstError({ ...valid, whatsapp: '+52 (867) 196-4690' })).toBeUndefined();
  });

  it('no se envía sin aceptar el aviso de privacidad y los términos de uso', () => {
    expect(firstError({ ...valid, acceptsLegal: false })).toBe('legalRequired');
  });
});
