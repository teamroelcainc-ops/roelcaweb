export type Season = 'christmas' | 'regular';

/** Temporada del personaje: navideño del 20 de noviembre al 6 de enero. */
export const seasonOf = (date: Date): Season => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const isChristmasSeason = month === 12 || (month === 11 && day >= 20) || (month === 1 && day <= 6);

  return isChristmasSeason ? 'christmas' : 'regular';
};
