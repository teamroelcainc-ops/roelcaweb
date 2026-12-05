import { describe, expect, it } from 'vitest';
import { quoteContactSchema } from './contactSchema';

const valid = { name: ' Ana Pérez ', company: '', email: ' ana@empresa.com ', countryCode: '+52' as const, whatsapp: '867 196 4690' };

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
      countryCode: '+52',
      whatsapp: '867 196 4690',
    });
  });

  it('la empresa y el correo son opcionales; nombre y WhatsApp no', () => {
    expect(firstError({ ...valid, name: '   ' })).toBe('nameRequired');
    expect(firstError({ ...valid, email: '' })).toBeUndefined();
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
});

describe('WhatsApp con lada', () => {
  it('rechaza un número de Estados Unidos con más de 10 dígitos', () => {
    expect(firstError({ ...valid, countryCode: '+1', whatsapp: '52 867 196 4690' })).toBe('whatsappInvalid');
  });
});
