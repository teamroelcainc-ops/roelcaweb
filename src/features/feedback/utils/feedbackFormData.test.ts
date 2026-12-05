import { describe, expect, it } from 'vitest';
import { EMPTY_FEEDBACK } from '../feedbackSchema';
import { buildFeedbackFormData } from './feedbackFormData';

describe('solicitud a /api/buzon', () => {
  it('sugerencia: tipo, mensaje, contacto e idioma; nada de los datos de una queja', () => {
    const formData = buildFeedbackFormData({ ...EMPTY_FEEDBACK, message: 'Más avisos', contact: 'ana@acme.com', name: 'No debe ir' }, 'en');
    expect(Object.fromEntries(formData.entries())).toEqual({
      tipo: 'sugerencia',
      mensaje: 'Más avisos',
      lang: 'en',
      contacto: 'ana@acme.com',
    });
  });

  it('felicitación anónima', () => {
    const formData = buildFeedbackFormData({ ...EMPTY_FEEDBACK, type: 'compliment', message: 'Gracias' }, 'es');
    expect(formData.get('tipo')).toBe('felicitacion');
    expect(formData.get('contacto')).toBe('');
  });

  it('queja: contacto, operación y evidencia', () => {
    const evidence = [new File(['a'], 'foto1.jpg'), new File(['b'], 'foto2.jpg')];
    const formData = buildFeedbackFormData(
      {
        ...EMPTY_FEEDBACK,
        type: 'complaint',
        message: 'Llegó tarde',
        name: 'Ana Pérez',
        company: 'Acme',
        phone: '8671964690',
        email: 'ana@acme.com',
        reference: 'TR-102345',
        serviceDate: '2026-11-20',
        trailerNumber: '53210',
        serviceType: 'Cruce',
        evidence,
      },
      'es',
    );

    expect(formData.get('tipo')).toBe('queja');
    expect(formData.get('nombre')).toBe('Ana Pérez');
    expect(formData.get('empresa')).toBe('Acme');
    expect(formData.get('telefono')).toBe('+528671964690');
    expect(formData.get('correo')).toBe('ana@acme.com');
    // El servidor responde a `contacto` si `correo` faltara: en una queja es el mismo correo.
    expect(formData.get('contacto')).toBe('ana@acme.com');
    expect(formData.get('referencia')).toBe('TR-102345');
    expect(formData.get('fecha')).toBe('2026-11-20');
    expect(formData.get('caja')).toBe('53210');
    expect(formData.get('servicio')).toBe('Cruce');
    expect(formData.getAll('evidencia')).toHaveLength(2);
  });
});
