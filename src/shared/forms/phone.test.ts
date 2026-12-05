import { describe, expect, it } from 'vitest';
import { nationalDigits, phoneE164 } from './phone';

describe('teléfono con lada', () => {
  it('deja los 10 dígitos aunque se repita la lada', () => {
    expect(nationalDigits('867 196 4690', '+52')).toBe('8671964690');
    expect(nationalDigits('+52 1 867 196 4690', '+52')).toBe('8671964690');
    expect(nationalDigits('1 (956) 123-4567', '+1')).toBe('9561234567');
  });

  it('rechaza lo que no son 10 dígitos', () => {
    expect(nationalDigits('867 196 469', '+52')).toBeNull();
    expect(nationalDigits('52 867 196 4690', '+1')).toBeNull();
  });

  it('arma el número internacional', () => {
    expect(phoneE164('867 196 4690', '+52')).toBe('+528671964690');
    expect(phoneE164('956-123-4567', '+1')).toBe('+19561234567');
  });
});
