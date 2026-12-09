import { describe, expect, it } from 'vitest';
import { EMPTY_SERVICE_DRAFT } from '../types';
import type { ServiceDraft } from '../types';
import { draftsToQuote, getQuoteProgress, normalizeServiceDraft } from './quoteFlow';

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

  it('flete en caja o plana de importación: pregunta si también quiere el cruce; sin cruce no pide aduana', () => {
    const freight = draft({ serviceType: 'freight', freightType: 'direct', operation: 'import', trailer: 'dryVan', load: 'loaded' });
    expect(getQuoteProgress(freight)).toEqual({
      visibleSteps: ['freightType', 'operation', 'trailer', 'load', 'crossing'],
      isComplete: false,
    });
    expect(getQuoteProgress({ ...freight, crossing: 'without' })).toEqual({
      visibleSteps: ['freightType', 'operation', 'trailer', 'load', 'crossing', 'places'],
      isComplete: true,
    });
    expect(getQuoteProgress({ ...freight, trailer: 'flatbed', crossing: 'with' }).visibleSteps).toEqual([
      'freightType',
      'operation',
      'trailer',
      'load',
      'crossing',
      'customs',
    ]);
  });

  it('flete en Nissan o 3.5 toneladas de importación: el cruce va incluido y pide aduana, sin preguntar', () => {
    const pickup = draft({ serviceType: 'freight', freightType: 'direct', operation: 'import', trailer: 'pickup', load: 'loaded' });
    expect(getQuoteProgress(pickup).visibleSteps).toEqual(['freightType', 'operation', 'trailer', 'load', 'customs']);
    expect(getQuoteProgress({ ...pickup, trailer: 'truck35', customs: 'laredo240' }).isComplete).toBe(true);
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

  it('Nissan y 3.5 t solo existen en fletes', () => {
    expect(normalizeServiceDraft(draft({ serviceType: 'crossing', trailer: 'pickup' })).trailer).toBeNull();
    expect(normalizeServiceDraft(draft({ serviceType: 'freight', trailer: 'truck35' })).trailer).toBe('truck35');
  });

  it('al pasar de Nissan a caja se borran la aduana y la respuesta del cruce se vuelve a pedir', () => {
    const pickup = draft({ serviceType: 'freight', freightType: 'direct', operation: 'import', trailer: 'pickup', customs: 'laredo240' });
    const dryVan = normalizeServiceDraft({ ...pickup, trailer: 'dryVan' });
    expect(dryVan.customs).toBeNull();
    expect(dryVan.crossing).toBeNull();
    expect(normalizeServiceDraft({ ...dryVan, crossing: 'with', operation: 'domestic' }).crossing).toBeNull();
  });

  it('si nada cambia devuelve el mismo objeto', () => {
    const same = draft({ serviceType: 'crossing', operation: 'import' });
    expect(normalizeServiceDraft(same)).toBe(same);
  });
});

describe('servicios que se agregan a la cotización', () => {
  const freight = draft({
    serviceType: 'freight',
    freightType: 'direct',
    operation: 'import',
    trailer: 'dryVan',
    load: 'loaded',
    crossing: 'with',
    customs: 'laredo240',
  });

  it('flete en caja CON cruce: primero el cruce (con su aduana) y luego el flete sin aduana', () => {
    const [crossing, freightOnly] = draftsToQuote(freight);
    expect(crossing).toMatchObject({
      serviceType: 'crossing',
      operation: 'import',
      trailer: 'dryVan',
      load: 'loaded',
      customs: 'laredo240',
    });
    expect(freightOnly).toMatchObject({ serviceType: 'freight', customs: null });
  });

  it('sin cruce, o en una unidad que ya lo incluye, es un solo servicio', () => {
    expect(draftsToQuote({ ...freight, crossing: 'without', customs: null })).toHaveLength(1);
    expect(draftsToQuote({ ...freight, trailer: 'pickup', crossing: null })).toHaveLength(1);
  });
});
