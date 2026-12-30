import { describe, expect, it } from 'vitest';
import { quoteContactSchema, whatsappWithCode } from './contactSchema';

const valid = { name: ' Ana Pérez ', company: '', email: ' ana@empresa.com ', countryCode: '+52', whatsapp: '867 196 4690' };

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

  it('WhatsApp: 10 dígitos, con o sin la lada repetida, espacios o guiones', () => {
    expect(firstError({ ...valid, whatsapp: '867196' })).toBe('whatsappInvalid');
    expect(firstError({ ...valid, whatsapp: '867 196 46901' })).toBe('whatsappInvalid');
    expect(firstError({ ...valid, whatsapp: '+52 (867) 196-4690' })).toBeUndefined();
    expect(firstError({ ...valid, countryCode: '+1', whatsapp: '1 (956) 123-4567' })).toBeUndefined();
    expect(firstError({ ...valid, countryCode: '+44' })).toBeDefined();
  });

  // Pedido de Roelca: +52 para México, +1 para Estados Unidos y Canadá.
  it('el WhatsApp se escribe con su lada y no la duplica', () => {
    expect(whatsappWithCode('(867) 196-4690', '+52')).toBe('+52 867 196 4690');
    expect(whatsappWithCode('+52 867 196 4690', '+52')).toBe('+52 867 196 4690');
    expect(whatsappWithCode('+52 1 867 196 4690', '+52')).toBe('+52 867 196 4690');
    expect(whatsappWithCode('956 123 4567', '+1')).toBe('+1 956 123 4567');
    expect(whatsappWithCode('+1 956 123 4567', '+1')).toBe('+1 956 123 4567');
    expect(whatsappWithCode('12345', '+52')).toBeNull();
  });
});
