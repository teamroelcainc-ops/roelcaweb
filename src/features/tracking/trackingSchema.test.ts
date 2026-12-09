import { describe, expect, it } from 'vitest';
import {
  formatReferenceNumber,
  formatTrackingTime,
  readTrackingResponse,
  splitReference,
  toTrackingRequest,
  trackingFormSchema,
  trackingSchema,
} from './trackingSchema';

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
  it('con resultado: solo lo mínimo (servicio, último estatus y fechas); origen, destino y bitácora no se leen', () => {
    const result = readTrackingResponse({ result: consulta });
    expect(result.kind).toBe('found');
    if (result.kind !== 'found') return;
    expect(result.shipment).toEqual({
      reference: 'TR-021226-006',
      status: 'En Tránsito (a Aduana Mx)',
      stage: 'enProceso',
      service: 'Transfer',
      serviceDate: '2026-12-02',
      updatedAt: '2026-12-02T17:10:00.000Z',
    });
  });

  it('también entiende la respuesta nueva del servidor, sin origen, destino ni bitácora', () => {
    const minima = {
      referencia: consulta.referencia,
      estatus: consulta.estatus,
      etapa: consulta.etapa,
      servicio: 'Cruce de Importación - Caja - Cargada - 240 Nldo - Laredo - Nuevo Laredo',
      fechaServicio: consulta.fechaServicio,
      actualizadoEn: consulta.actualizadoEn,
    };
    expect(readTrackingResponse({ result: minima }).kind).toBe('found');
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

describe('referencia de la Cuenta Espejo', () => {
  it('pone el guion al escribir el séptimo dígito', () => {
    expect(formatReferenceNumber('160626')).toBe('160626');
    expect(formatReferenceNumber('1606260')).toBe('160626-0');
    expect(formatReferenceNumber('160626001')).toBe('160626-001');
    expect(formatReferenceNumber('16 06 26 - 001')).toBe('160626-001');
    expect(formatReferenceNumber('16062600112345')).toBe('160626-0011');
  });

  it('si pega la referencia completa, toma su prefijo', () => {
    expect(splitReference('fl-160626-001')).toEqual({ prefix: 'FL', number: '160626-001' });
    expect(splitReference('LO160626001')).toEqual({ prefix: 'LO', number: '160626-001' });
    expect(splitReference('RNT-160626-001')).toEqual({ prefix: null, number: '160626-001' });
    expect(splitReference('160626-00')).toEqual({ prefix: null, number: '160626-00' });
  });

  it('pide fecha de 6 dígitos y consecutivo de 3 o 4', () => {
    const values = { prefix: 'TR' as const, referenceNumber: '160626-001', checkCode: '53210' };
    expect(trackingFormSchema.safeParse(values).success).toBe(true);
    expect(trackingFormSchema.safeParse({ ...values, referenceNumber: '' }).error?.issues[0]?.message).toBe('referenceRequired');
    expect(trackingFormSchema.safeParse({ ...values, referenceNumber: '160626-0' }).error?.issues[0]?.message).toBe('referenceFormat');
    expect(trackingFormSchema.safeParse({ ...values, prefix: 'RNT' }).success).toBe(false);
  });

  it('arma la referencia que se consulta', () => {
    expect(toTrackingRequest({ prefix: 'FL', referenceNumber: '160626-001', checkCode: ' 53210 ' })).toEqual({
      reference: 'FL-160626-001',
      checkCode: '53210',
    });
  });
});
