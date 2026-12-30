export type Season = 'christmas' | 'newYear' | 'regular';

/** Año que celebra el personaje de Año Nuevo (su gorro dice 2027). Para otro año hace falta su propia imagen. */
export const NEW_YEAR_MASCOT_YEAR = 2027;

/**
 * Temporada del personaje: navideño del 20 de noviembre al 6 de enero. Del 26 de diciembre al 6 de enero va el de
 * Año Nuevo, solo cuando hay imagen de ese año (NEW_YEAR_MASCOT_YEAR); si no, sigue el navideño.
 */
export const seasonOf = (date: Date): Season => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const isChristmasSeason = month === 12 || (month === 11 && day >= 20) || (month === 1 && day <= 6);
  if (!isChristmasSeason) return 'regular';

  const isNewYearDays = (month === 12 && day >= 26) || month === 1;
  const yearCelebrated = month === 1 ? date.getFullYear() : date.getFullYear() + 1;
  return isNewYearDays && yearCelebrated === NEW_YEAR_MASCOT_YEAR ? 'newYear' : 'christmas';
};
