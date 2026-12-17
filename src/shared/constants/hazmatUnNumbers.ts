// Claves UN de materiales peligrosos (HAZMAT) que Roelca maneja. Lista de Dirección (dic 2026): las que ya se
// manejaban más las que se agregaron. Una clave que no está aquí no se rechaza: un ejecutivo confirma si se
// maneja. La descripción es el nombre de la NOM-002-SCT-SEMAR-ARTF/2023 (Listado de substancias y materiales
// peligrosos, SICT; DOF 18-dic-2023), Apéndice B. En UN3065 se indica el rango de alcohol que maneja Roelca.

export type HazmatUnNumber = {
  /** «UN» + 4 dígitos. */
  code: string;
  description: string;
  /** Clase de riesgo (división incluida, ej. 2.1). */
  hazardClass: string;
};

export const HAZMAT_UN_NUMBERS: readonly HazmatUnNumber[] = [
  { code: 'UN1098', description: 'ALCOHOL ALÍLICO', hazardClass: '6.1' },
  { code: 'UN1133', description: 'ADHESIVOS que contienen líquidos inflamables', hazardClass: '3' },
  { code: 'UN1139', description: 'SOLUCIONES PARA REVESTIMIENTOS', hazardClass: '3' },
  { code: 'UN1170', description: 'ETANOL (ALCOHOL ETÍLICO) o ETANOL EN SOLUCIÓN', hazardClass: '3' },
  { code: 'UN1210', description: 'TINTA DE IMPRENTA, inflamable, o MATERIALES RELACIONADOS CON LA TINTA DE IMPRENTA', hazardClass: '3' },
  { code: 'UN1230', description: 'METANOL', hazardClass: '3' },
  { code: 'UN1263', description: 'PINTURAS (incluidas pinturas, lacas, esmaltes y barnices) o PRODUCTOS PARA PINTURA', hazardClass: '3' },
  { code: 'UN1266', description: 'PRODUCTOS DE PERFUMERÍA que contengan disolventes inflamables', hazardClass: '3' },
  { code: 'UN1719', description: 'LÍQUIDO ALCALINO CÁUSTICO, N.E.P.', hazardClass: '8' },
  { code: 'UN1760', description: 'LÍQUIDO CORROSIVO, N.E.P.', hazardClass: '8' },
  { code: 'UN1791', description: 'HIPOCLORITOS EN SOLUCIÓN', hazardClass: '8' },
  { code: 'UN1824', description: 'HIDRÓXIDO DE SODIO EN SOLUCIÓN', hazardClass: '8' },
  { code: 'UN1866', description: 'RESINA, SOLUCIONES DE, inflamables', hazardClass: '3' },
  { code: 'UN1915', description: 'CICLOHEXANONA', hazardClass: '3' },
  { code: 'UN1950', description: 'AEROSOLES', hazardClass: '2.1' },
  { code: 'UN1962', description: 'ETILENO', hazardClass: '2.1' },
  { code: 'UN1992', description: 'LÍQUIDO INFLAMABLE, TÓXICO, N.E.P.', hazardClass: '3' },
  { code: 'UN1993', description: 'LÍQUIDO INFLAMABLE, N.E.P.', hazardClass: '3' },
  { code: 'UN2216', description: 'HARINA DE PESCADO (DESECHOS DE PESCADO) ESTABILIZADA', hazardClass: '9' },
  { code: 'UN2286', description: 'PENTAMETILHEPTANO', hazardClass: '3' },
  { code: 'UN2857', description: 'MÁQUINAS REFRIGERADORAS que contienen gases no inflamables ni tóxicos', hazardClass: '2.2' },
  { code: 'UN2880', description: 'HIPOCLORITO DE CALCIO HIDRATADO', hazardClass: '5.1' },
  { code: 'UN2922', description: 'LÍQUIDO CORROSIVO, TÓXICO, N.E.P.', hazardClass: '8' },
  { code: 'UN3065', description: 'BEBIDAS ALCOHÓLICAS (más del 24 % de alcohol)', hazardClass: '3' },
  { code: 'UN3077', description: 'SUBSTANCIA SÓLIDA PELIGROSA PARA EL MEDIO AMBIENTE, N.E.P.', hazardClass: '9' },
  { code: 'UN3082', description: 'SUBSTANCIA LÍQUIDA PELIGROSA PARA EL MEDIO AMBIENTE, N.E.P.', hazardClass: '9' },
  { code: 'UN3092', description: '1-METOXI-2-PROPANOL', hazardClass: '3' },
  { code: 'UN3159', description: '1,1,1,2-TETRAFLUOROETANO (gas refrigerante R 134a)', hazardClass: '2.2' },
  { code: 'UN3163', description: 'GAS LICUADO, N.E.P.', hazardClass: '2.2' },
  { code: 'UN3175', description: 'SÓLIDO QUE CONTIENE LÍQUIDO INFLAMABLE, N.E.P.', hazardClass: '4.1' },
  { code: 'UN3265', description: 'LÍQUIDO CORROSIVO, ÁCIDO, ORGÁNICO, N.E.P.', hazardClass: '8' },
  { code: 'UN3267', description: 'LÍQUIDO CORROSIVO, BÁSICO, ORGÁNICO, N.E.P.', hazardClass: '8' },
  { code: 'UN3268', description: 'DISPOSITIVOS DE SEGURIDAD de iniciación eléctrica', hazardClass: '9' },
  { code: 'UN3273', description: 'NITRILOS INFLAMABLES, TÓXICOS, N.E.P.', hazardClass: '3' },
  { code: 'UN3342', description: 'XANTATOS', hazardClass: '4.2' },
  { code: 'UN3358', description: 'MÁQUINAS REFRIGERADORAS que contienen gas licuado inflamable, no tóxico', hazardClass: '2.1' },
  { code: 'UN3363', description: 'MERCANCÍAS PELIGROSAS EN MAQUINARIA', hazardClass: '9' },
  { code: 'UN3480', description: 'BATERÍAS DE IÓN LITIO', hazardClass: '9' },
  { code: 'UN3481', description: 'BATERÍAS DE IÓN LITIO INSTALADAS EN UN EQUIPO o EMBALADAS CON UN EQUIPO', hazardClass: '9' },
  { code: 'UN3532', description: 'SUBSTANCIA POLIMERIZANTE, LÍQUIDA, ESTABILIZADA, N.E.P.', hazardClass: '4.1' },
];

/** Las clases de riesgo de la lista, sin repetir y en orden. */
export const HAZMAT_CLASSES: readonly string[] = [...new Set(HAZMAT_UN_NUMBERS.map((entry) => entry.hazardClass))].sort(
  (a, b) => Number(a) - Number(b),
);

/** La clave de la lista que corresponde a lo que escribió el visitante («un 1993», «1993», «UN1993»), o undefined. */
export const findHazmatUnNumber = (input: string): HazmatUnNumber | undefined => {
  const digits = input.replace(/\D/g, '');
  if (digits.length !== 4) return undefined;
  return HAZMAT_UN_NUMBERS.find((entry) => entry.code === `UN${digits}`);
};
