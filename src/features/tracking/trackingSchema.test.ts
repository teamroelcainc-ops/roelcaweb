import { describe, expect, it } from 'vitest';
import { formatTrackingTime, readTrackingResponse, trackingSchema } from './trackingSchema';

const consulta = {
  referencia: 'TR-021226-006',
  estatus: 'En Tránsito (a Aduana Mx)',
  etapa: 'enProceso',
  servicio: 'Transfer',
  fechaServicio: '2026-12-02',
  origen: 'Patio A',
  destino: 'Planta B',
  actualizadoEn: '2026-12-02T17:10:00.000Z',
  movimientos: [
    { estatus: 'En Origen', fechaHora: '2026-12-02T09:00' },
    { estatus: 'En Tránsito (a Aduana Mx)', fechaHora: '2026-12-02T11:02' },
  ],
};

describe('trackingSchema', () => {
  it('pide la referencia y el número de caja', () => {
    expect(trackingSchema.safeParse({ reference: 'TR-123456-001', checkCode: '53210' }).success).toBe(true);
    expect(trackingSchema.safeParse({ reference: ' ', checkCode: '53210' }).error?.issues[0]?.message).toBe('referenceRequired');
    expect(trackingSchema.safeParse({ reference: 'TR-123456-001', checkCode: '' }).error?.issues[0]?.message).toBe('checkCodeRequired');
  });
});

describe('readTrackingResponse', () => {
  it('con resultado: el servicio con sus pasos', () => {
    const result = readTrackingResponse({ result: consulta });
    expect(result.kind).toBe('found');
    if (result.kind !== 'found') return;
    expect(result.shipment).toMatchObject({ reference: 'TR-021226-006', stage: 'enProceso', origin: 'Patio A', destination: 'Planta B' });
    expect(result.shipment.steps).toEqual([
      { status: 'En Origen', time: '2026-12-02T09:00' },
      { status: 'En Tránsito (a Aduana Mx)', time: '2026-12-02T11:02' },
    ]);
  });

  it('cada error de la función a lo que se le dice al cliente', () => {
    expect(readTrackingResponse({ error: { status: 'NOT_FOUND', message: 'x' } })).toEqual({ kind: 'notFound' });
    expect(readTrackingResponse({ error: { status: 'RESOURCE_EXHAUSTED' } })).toEqual({ kind: 'tooMany' });
    expect(readTrackingResponse({ error: { status: 'UNAVAILABLE' } })).toEqual({ kind: 'unavailable' });
    expect(readTrackingResponse({ error: { status: 'INTERNAL' } })).toEqual({ kind: 'failed' });
  });

  it('una respuesta que no se entiende es un fallo', () => {
    expect(readTrackingResponse(null)).toEqual({ kind: 'failed' });
    expect(readTrackingResponse({ result: { referencia: 'X' } })).toEqual({ kind: 'failed' });
  });
});

describe('formatTrackingTime', () => {
  it('la hora capturada se muestra tal cual (ya es de Nuevo Laredo)', () => {
    const text = formatTrackingTime('2026-12-02T11:02', 'es');
    expect(text).toContain('2026');
    expect(text).toMatch(/11:02/);
  });

  it('un instante se muestra en hora de Nuevo Laredo', () => {
    // 17:10 UTC = 11:10 en Nuevo Laredo (UTC-6 en diciembre).
    expect(formatTrackingTime('2026-12-02T17:10:00.000Z', 'es')).toMatch(/11:10/);
  });

  it('una fecha sola, sin hora; algo que no es fecha, vacío', () => {
    expect(formatTrackingTime('2026-12-02', 'en')).toBe('Dec 2, 2026');
    expect(formatTrackingTime('', 'es')).toBe('');
    expect(formatTrackingTime('mañana', 'es')).toBe('');
  });
});
