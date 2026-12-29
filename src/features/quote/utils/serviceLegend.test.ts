import { describe, expect, it } from 'vitest';
import { EMPTY_SERVICE_DRAFT } from '../types';
import type { ServiceDraft } from '../types';
import { buildServiceDetail, buildServiceLegend, isNormalDistanceMove } from './serviceLegend';

const draft = (changes: Partial<ServiceDraft>): ServiceDraft => ({ ...EMPTY_SERVICE_DRAFT, ...changes });

const importCrossing = draft({ serviceType: 'crossing', operation: 'import', customs: 'laredo240', load: 'loaded', trailer: 'dryVan' });

describe('renglón del servicio', () => {
  it('cruce de importación: remolque, carga en femenino, aduana y sentido', () => {
    expect(buildServiceLegend(importCrossing, 'es')).toBe('Cruce de Importación - Caja - Cargada - 240 Laredo - Laredo - Nuevo Laredo');
    expect(buildServiceLegend(importCrossing, 'en')).toBe('Crossing (Import) - Dry van - Loaded - 240 Laredo - Laredo - Nuevo Laredo');
  });

  it('cruce de exportación va de Nuevo Laredo a Laredo', () => {
    const exportCrossing = {
      ...importCrossing,
      operation: 'export' as const,
      customs: 'colombia800' as const,
      load: 'empty' as const,
      trailer: 'flatbed' as const,
    };
    expect(buildServiceLegend(exportCrossing, 'es')).toBe('Cruce de Exportación - Plana - Vacía - 800 Colombia - Nuevo Laredo - Laredo');
  });

  it('remolque «Otro»: usa lo que escribió el visitante y la carga va en masculino', () => {
    const other = { ...importCrossing, trailer: 'other' as const, otherTrailer: ' Rabón ' };
    expect(buildServiceLegend(other, 'es')).toBe('Cruce de Importación - Rabón - Cargado - 240 Laredo - Laredo - Nuevo Laredo');
    expect(buildServiceLegend({ ...other, otherTrailer: '' }, 'es')).toContain(' - Otro - Cargado - ');
  });

  it('HAZMAT lleva la clave UN solo con dígitos', () => {
    expect(buildServiceLegend({ ...importCrossing, load: 'hazmat', unNumber: ' un 1203 ' }, 'es')).toContain(' - HAZMAT UN1203 - ');
    expect(buildServiceLegend({ ...importCrossing, load: 'hazmat' }, 'es')).toContain(' - HAZMAT - ');
  });

  it('flete directo en caja: sin aduana (el cruce va aparte) y ruta por ciudad', () => {
    const freight = draft({
      serviceType: 'freight',
      freightType: 'direct',
      operation: 'export',
      customs: 'laredo240',
      load: 'loaded',
      trailer: 'dryVan',
      origin: { country: 'mexico', zip: '64000', state: 'Nuevo León', city: 'Monterrey' },
      destination: { country: 'mexico', zip: '88000', state: 'Tamaulipas', city: 'Nuevo Laredo' },
    });
    expect(buildServiceLegend(freight, 'es')).toBe('Flete de Exportación - Caja - Cargada - Monterrey a Nuevo Laredo');
    expect(buildServiceLegend(freight, 'en')).toBe('Freight (Export) - Dry van - Loaded - Monterrey to Nuevo Laredo');
  });

  it('flete en Nissan o 3.5 toneladas: incluye el cruce, así que lleva la aduana', () => {
    const pickup = draft({
      serviceType: 'freight',
      freightType: 'direct',
      operation: 'import',
      customs: 'laredo240',
      load: 'loaded',
      trailer: 'pickup',
      origin: { country: 'unitedStates', zip: '78041', state: 'Texas', city: 'Laredo' },
      destination: { country: 'mexico', zip: '64000', state: 'Nuevo León', city: 'Monterrey' },
    });
    expect(buildServiceLegend(pickup, 'es')).toBe('Flete de Importación - Nissan - Cargado - 240 Laredo - Laredo a Monterrey');
    expect(buildServiceLegend({ ...pickup, trailer: 'truck35' }, 'en')).toBe(
      'Freight (Import) - 3.5-ton truck - Loaded - 240 Laredo - Laredo to Monterrey',
    );
  });

  it('flete consolidado nacional: sin remolque, carga «Regular» y sin aduana', () => {
    const consolidated = draft({ serviceType: 'freight', freightType: 'consolidated', operation: 'domestic', load: 'loaded' });
    expect(buildServiceLegend(consolidated, 'es')).toBe('Flete Consolidado Nacional - Regular - Origen a Destino');
    expect(buildServiceLegend(consolidated, 'en')).toBe('Consolidated freight (Domestic) - Regular - Origin to Destination');
  });

  it('movimiento: ciudad y lugares', () => {
    const move = draft({
      serviceType: 'localMove',
      moveCity: 'laredoTx',
      load: 'empty',
      trailer: 'dryVan',
      moveOrigin: 'Patio Roelca',
      moveDestination: 'Bodega 4',
    });
    expect(buildServiceLegend(move, 'es')).toBe('Movimiento - Caja - Vacía - Laredo, TX - Patio Roelca a Bodega 4');
    expect(buildServiceLegend(move, 'en')).toBe('Local move - Dry van - Empty - Laredo, TX - Patio Roelca to Bodega 4');
  });

  it('movimiento sin origen ni destino: «Distancia Normal» (pedido de Roelca); con uno solo, ese', () => {
    const move = draft({
      serviceType: 'localMove',
      moveCity: 'nuevoLaredo',
      load: 'loaded',
      trailer: 'dryVan',
      moveOrigin: ' ',
      moveDestination: '',
    });
    expect(isNormalDistanceMove(move)).toBe(true);
    expect(buildServiceLegend(move, 'es')).toBe('Movimiento - Caja - Cargada - Nuevo Laredo - Distancia Normal');
    expect(buildServiceLegend(move, 'en')).toBe('Local move - Dry van - Loaded - Nuevo Laredo - Normal distance');
    expect(buildServiceLegend({ ...move, moveOrigin: 'Patio Roelca' }, 'es')).toBe(
      'Movimiento - Caja - Cargada - Nuevo Laredo - Desde Patio Roelca',
    );
    expect(buildServiceLegend({ ...move, moveDestination: 'Bodega 4' }, 'en')).toBe(
      'Local move - Dry van - Loaded - Nuevo Laredo - To Bodega 4',
    );
    expect(isNormalDistanceMove({ ...move, moveDestination: 'Bodega 4' })).toBe(false);
    expect(isNormalDistanceMove(draft({ serviceType: 'crossing' }))).toBe(false);
  });

  it('otro servicio', () => {
    expect(buildServiceLegend(draft({ serviceType: 'other', otherDescription: 'Maniobras en patio' }), 'es')).toBe(
      'Otro servicio: Maniobras en patio',
    );
    expect(buildServiceLegend(draft({ serviceType: 'other' }), 'en')).toBe('Other service: to be described');
  });
});

describe('detalle del servicio', () => {
  it('flete: origen y destino completos y los comentarios', () => {
    const freight = draft({
      serviceType: 'freight',
      comments: ' 20 tarimas ',
      origin: { country: 'mexico', zip: '64000', state: 'Nuevo León', city: 'Monterrey' },
      destination: { country: 'unitedStates', zip: '78041', state: 'Texas', city: 'Laredo' },
    });
    expect(buildServiceDetail(freight, 'es')).toBe(
      'Origen: Monterrey, Nuevo León, México · C.P. 64000\nDestino: Laredo, Texas, Estados Unidos · ZIP 78041\nMercancía / instrucciones: 20 tarimas',
    );
    expect(buildServiceDetail(freight, 'en')).toContain('Destination: Laredo, Texas, United States · ZIP 78041');
  });

  it('los demás servicios solo llevan comentarios, o nada', () => {
    expect(buildServiceDetail({ ...importCrossing, comments: 'Con inspección' }, 'es')).toBe('Mercancía / instrucciones: Con inspección');
    expect(buildServiceDetail(importCrossing, 'es')).toBe('');
  });
});
