// Claves UN de materiales peligrosos (HAZMAT) que Roelca maneja. Lista de Dirección (dic 2026): las que ya se
// manejaban más las que se agregaron. Una clave que no está aquí no se rechaza: un ejecutivo confirma si se
// maneja. La descripción va como la entregó Roelca (nombre de embarque en español).

export type HazmatUnNumber = {
  /** «UN» + 4 dígitos. */
  code: string;
  description: string;
  /** Clase de riesgo (división incluida, ej. 2.1). */
  hazardClass: string;
};

export const HAZMAT_UN_NUMBERS: readonly HazmatUnNumber[] = [
  { code: 'UN1098', description: 'Alcohol alílico (alcohol propenílico)', hazardClass: '6.1' },
  { code: 'UN1133', description: 'Adhesivos que contienen líquido inflamable', hazardClass: '3' },
  { code: 'UN1139', description: 'Soluciones para revestimientos', hazardClass: '3' },
  { code: 'UN1170', description: 'Etanol (alcohol etílico) en solución', hazardClass: '3' },
  { code: 'UN1210', description: 'Tinta de imprenta inflamable', hazardClass: '3' },
  { code: 'UN1230', description: 'Metanol', hazardClass: '3' },
  { code: 'UN1263', description: 'Pinturas, esmaltes, barnices y materiales relacionados', hazardClass: '3' },
  { code: 'UN1266', description: 'Productos de perfumería', hazardClass: '3' },
  { code: 'UN1719', description: 'Líquido alcalino cáustico', hazardClass: '8' },
  { code: 'UN1760', description: 'Líquido corrosivo, N.E.P.', hazardClass: '8' },
  { code: 'UN1791', description: 'Hipoclorito en solución (cloro)', hazardClass: '8' },
  { code: 'UN1824', description: 'Hidróxido sódico en solución', hazardClass: '8' },
  { code: 'UN1866', description: 'Resina en solución, inflamable', hazardClass: '3' },
  { code: 'UN1915', description: 'Ciclohexanona', hazardClass: '3' },
  { code: 'UN1950', description: 'Aerosoles inflamables', hazardClass: '2.1' },
  { code: 'UN1962', description: 'Etileno comprimido', hazardClass: '2.1' },
  { code: 'UN1992', description: 'Líquido inflamable, tóxico, N.E.P.', hazardClass: '3' },
  { code: 'UN1993', description: 'Líquido inflamable', hazardClass: '3' },
  { code: 'UN2216', description: 'Harina de pescado estabilizada', hazardClass: '9' },
  { code: 'UN2286', description: 'Pentametilheptano', hazardClass: '3' },
  { code: 'UN2857', description: 'Máquinas refrigerantes', hazardClass: '2.2' },
  { code: 'UN2880', description: 'Hipoclorito de calcio hidratado', hazardClass: '5.1' },
  { code: 'UN2922', description: 'Líquido corrosivo, tóxico, N.E.P.', hazardClass: '8' },
  { code: 'UN3065', description: 'Bebidas alcohólicas (más del 24 % de alcohol)', hazardClass: '3' },
  { code: 'UN3077', description: 'Sustancias ambientalmente peligrosas, sólido', hazardClass: '9' },
  { code: 'UN3082', description: 'Sustancias ambientalmente peligrosas, líquido', hazardClass: '9' },
  { code: 'UN3092', description: '1-Metoxi-2-propanol', hazardClass: '3' },
  { code: 'UN3159', description: 'Tetrafluoroetano', hazardClass: '2.2' },
  { code: 'UN3163', description: 'Gases licuados, N.E.P.', hazardClass: '2.2' },
  { code: 'UN3175', description: 'Sólidos con líquido inflamable', hazardClass: '4.1' },
  { code: 'UN3265', description: 'Líquido corrosivo, ácido, orgánico', hazardClass: '8' },
  { code: 'UN3267', description: 'Líquido corrosivo, básico, orgánico, N.E.P.', hazardClass: '8' },
  { code: 'UN3268', description: 'Dispositivos de seguridad (infladores, paneles)', hazardClass: '9' },
  { code: 'UN3273', description: 'Nitrilos inflamables, tóxicos, N.E.P.', hazardClass: '3' },
  { code: 'UN3342', description: 'Xantatos (isopropilxantato de sodio)', hazardClass: '4.2' },
  { code: 'UN3358', description: 'Máquinas refrigerantes con gas licuado inflamable no tóxico', hazardClass: '2.1' },
  { code: 'UN3363', description: 'Mercancías peligrosas en maquinaria', hazardClass: '9' },
  { code: 'UN3480', description: 'Baterías recargables de ion litio', hazardClass: '9' },
  { code: 'UN3481', description: 'Baterías de ion litio en equipos', hazardClass: '9' },
  { code: 'UN3532', description: 'Materia líquida que polimeriza, estabilizada, N.E.P.', hazardClass: '4.1' },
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
