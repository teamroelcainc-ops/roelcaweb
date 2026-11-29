import { describe, expect, it } from 'vitest';
import { buildWhatsAppUrl } from './buildWhatsAppUrl';

describe('enlace de WhatsApp', () => {
  it('lleva el número de Roelca y el mensaje codificado', () => {
    expect(buildWhatsAppUrl('Hola Roelca, ¿me cotizan?')).toBe('https://wa.me/528671964690?text=Hola%20Roelca%2C%20%C2%BFme%20cotizan%3F');
  });

  it('un mensaje con & o # no rompe el enlace', () => {
    expect(buildWhatsAppUrl('POD & factura #12')).toBe('https://wa.me/528671964690?text=POD%20%26%20factura%20%2312');
  });
});
