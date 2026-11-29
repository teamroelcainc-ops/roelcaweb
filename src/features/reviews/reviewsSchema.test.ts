import { describe, expect, it } from 'vitest';
import { parseReviews } from './reviewsSchema';

describe('opiniones de /api/resenas', () => {
  it('pasa cada opinión al modelo del sitio', () => {
    expect(parseReviews([{ n: 5, c: 'Excelente servicio', firma: 'A. P. · Acme', fecha: '2026-11-20' }])).toEqual([
      { rating: 5, comment: 'Excelente servicio', signature: 'A. P. · Acme', date: '2026-11-20' },
    ]);
  });

  it('descarta la opinión mal formada y conserva las demás', () => {
    const reviews = parseReviews([
      { n: 4, c: 'Muy puntuales', firma: 'L. R.', fecha: '2026-10-02' },
      { n: 9, c: 'Estrellas fuera de rango', firma: 'X', fecha: '2026-10-02' },
      { n: 5, c: '', firma: 'Sin comentario', fecha: '2026-10-02' },
      { n: 5, c: 'Sin fecha', firma: 'X' },
      null,
    ]);
    expect(reviews.map((review) => review.comment)).toEqual(['Muy puntuales']);
  });

  it('una respuesta que no es una lista cuenta como sin opiniones', () => {
    expect(parseReviews(null)).toEqual([]);
    expect(parseReviews({ error: 'x' })).toEqual([]);
  });

  it('de una fecha con hora se queda con el día', () => {
    expect(parseReviews([{ n: 5, c: 'Bien', firma: 'X', fecha: '2026-11-20T18:30:00Z' }])[0]?.date).toBe('2026-11-20');
  });
});
