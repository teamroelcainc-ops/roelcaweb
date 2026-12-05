import { describe, expect, it } from 'vitest';
import { nationalDigits, quoteContactSchema, whatsappE164 } from './contactSchema';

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
});

describe('WhatsApp con lada', () => {
  it('deja los 10 dígitos aunque el visitante repita la lada', () => {
    expect(nationalDigits('867 196 4690', '+52')).toBe('8671964690');
    expect(nationalDigits('+52 1 867 196 4690', '+52')).toBe('8671964690');
    expect(nationalDigits('1 (956) 123-4567', '+1')).toBe('9561234567');
    expect(nationalDigits('867 196 469', '+52')).toBeNull();
  });
  it('arma el número internacional', () => {
    expect(whatsappE164('867 196 4690', '+52')).toBe('+528671964690');
    expect(whatsappE164('956-123-4567', '+1')).toBe('+19561234567');
  });
  it('rechaza un número de Estados Unidos con más de 10 dígitos', () => {
    expect(firstError({ ...valid, countryCode: '+1', whatsapp: '52 867 196 4690' })).toBe('whatsappInvalid');
  });
});
