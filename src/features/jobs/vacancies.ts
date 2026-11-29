import type { BilingualText } from '../../shared/i18n/language';

// VACANTES PUBLICADAS. Las administra Recursos Humanos: para abrir o cerrar una, se edita esta lista.
// Si el puesto (en español) empieza con «Operador», el formulario pide los documentos de operador.
//
// Ejemplo:
//   {
//     id: 'operador-quinta-rueda',
//     position: { es: 'Operador de tractocamión (quinta rueda)', en: 'Tractor-trailer driver' },
//     summary: { es: 'Cruces Nuevo Laredo ⇄ Laredo, TX.', en: 'Crossings Nuevo Laredo ⇄ Laredo, TX.' },
//     tags: [{ es: 'Licencia federal', en: 'Mexican federal license' }, { es: 'Visa y FAST', en: 'Visa and FAST' }],
//   },

export type Vacancy = {
  id: string;
  position: BilingualText;
  summary: BilingualText;
  tags: readonly BilingualText[];
};

export const VACANCIES: readonly Vacancy[] = [];

/** Opción del formulario para quien no ve su vacante. El valor es el que recibe RH en el correo. */
export const GENERAL_POOL_POSITION = 'Bolsa general';

/** Documentos que se le preguntan a un operador. Los valores son los que recibe RH en el correo. */
export const DRIVER_DOCUMENTS: readonly { value: string; label: BilingualText }[] = [
  { value: 'Licencia federal', label: { es: 'Licencia federal', en: 'Mexican federal license' } },
  { value: 'Visa', label: { es: 'Visa', en: 'Visa' } },
  { value: 'FAST', label: { es: 'FAST', en: 'FAST' } },
  { value: 'Experiencia en cruces', label: { es: 'Experiencia en cruces', en: 'Border crossing experience' } },
];

export const isDriverPosition = (position: string): boolean => position.startsWith('Operador');
