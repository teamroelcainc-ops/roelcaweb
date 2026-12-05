import { describe, expect, it } from 'vitest';
import { EMPTY_SERVICE_DRAFT } from '../types';
import type { ServiceDraft } from '../types';
import { getQuoteProgress, normalizeServiceDraft } from './quoteFlow';

const draft = (changes: Partial<ServiceDraft>): ServiceDraft => ({ ...EMPTY_SERVICE_DRAFT, ...changes });

describe('secuencia del cotizador', () => {
  it('sin servicio elegido no muestra preguntas', () => {
    expect(getQuoteProgress(EMPTY_SERVICE_DRAFT)).toEqual({ visibleSteps: [], isComplete: false });
  });

  it('cruce: una pregunta a la vez, en el orden del nombre (operación, remolque, carga, aduana)', () => {
    expect(getQuoteProgress(draft({ serviceType: 'crossing' })).visibleSteps).toEqual(['operation']);
    expect(getQuoteProgress(draft({ serviceType: 'crossing', operation: 'import' })).visibleSteps).toEqual(['operation', 'trailer']);
    expect(getQuoteProgress(draft({ serviceType: 'crossing', operation: 'import', trailer: 'dryVan' })).visibleSteps).toEqual([
      'operation',
      'trailer',
      'load',
    ]);

    const complete = draft({ serviceType: 'crossing', operation: 'import', customs: 'laredo240', load: 'loaded', trailer: 'dryVan' });
    expect(getQuoteProgress(complete)).toEqual({ visibleSteps: ['operation', 'trailer', 'load', 'customs'], isComplete: true });
  });

  it('flete nacional no pasa por aduana', () => {
    const progress = getQuoteProgress(
      draft({ serviceType: 'freight', freightType: 'direct', operation: 'domestic', trailer: 'dryVan', load: 'loaded' }),
    );
    expect(progress.visibleSteps).toEqual(['freightType', 'operation', 'trailer', 'load', 'places']);
    expect(progress.isComplete).toBe(true);
  });

  it('flete consolidado no pide remolque: queda completo al elegir la carga', () => {
    const consolidated = draft({
      serviceType: 'freight',
      freightType: 'consolidated',
      operation: 'export',
      customs: 'colombia800',
      load: 'loaded',
    });
    expect(getQuoteProgress(consolidated)).toEqual({
      visibleSteps: ['freightType', 'operation', 'load', 'customs', 'places'],
      isComplete: true,
    });
  });

  it('movimiento: ciudad, lugares, remolque y carga', () => {
    const move = draft({ serviceType: 'localMove', moveCity: 'laredoTx', load: 'empty', trailer: 'flatbed' });
    expect(getQuoteProgress(move)).toEqual({ visibleSteps: ['moveCity', 'movePlaces', 'trailer', 'load'], isComplete: true });
  });

  it('otro servicio solo pide la descripción', () => {
    expect(getQuoteProgress(draft({ serviceType: 'other' }))).toEqual({ visibleSteps: ['otherDescription'], isComplete: true });
  });
});

describe('opciones que dejan de aplicar', () => {
  it('«Nacional» se borra al cambiar de flete a cruce', () => {
    expect(normalizeServiceDraft(draft({ serviceType: 'crossing', operation: 'domestic' })).operation).toBeNull();
    expect(normalizeServiceDraft(draft({ serviceType: 'freight', operation: 'domestic' })).operation).toBe('domestic');
  });

  it('un flete consolidado no puede ir vacío', () => {
    expect(normalizeServiceDraft(draft({ serviceType: 'freight', freightType: 'consolidated', load: 'empty' })).load).toBeNull();
    expect(normalizeServiceDraft(draft({ serviceType: 'freight', freightType: 'direct', load: 'empty' })).load).toBe('empty');
  });

  it('si nada cambia devuelve el mismo objeto', () => {
    const same = draft({ serviceType: 'crossing', operation: 'import' });
    expect(normalizeServiceDraft(same)).toBe(same);
  });
});
