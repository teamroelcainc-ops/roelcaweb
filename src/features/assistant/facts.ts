import type { BilingualText } from '../../shared/i18n/language';

// «¿Sabías que…?»: el dato que el asistente muestra al abrirse y cambia cada tanto. Textos de la página
// actual. Cada texto continúa la frase «¿Sabías que…?», por eso empieza en minúscula.

export type Fact = {
  category: BilingualText;
  text: BilingualText;
};

export const FACT_CATEGORIES = {
  seasonal: { es: 'Temporada', en: 'Season' },
  funFact: { es: 'Dato curioso', en: 'Fun fact' },
  fromTheRoad: { es: 'Del camino', en: 'On the road' },
  roelca: { es: 'Roelca', en: 'Roelca' },
  notice: { es: 'Aviso', en: 'Notice' },
  weather: { es: 'Clima', en: 'Weather' },
  bridges: { es: 'Puentes', en: 'Bridges' },
} satisfies Record<string, BilingualText>;

export const FACTS: readonly Fact[] = [
  {
    category: FACT_CATEGORIES.seasonal,
    text: {
      es: 'en diciembre sube mucho el volumen de carga en la frontera. Programar con anticipación ayuda a evitar retrasos.',
      en: 'freight volume at the border jumps in December. Scheduling ahead helps avoid delays.',
    },
  },
  {
    category: FACT_CATEGORIES.funFact,
    text: {
      es: 'Nuevo Laredo es la aduana fronteriza con mayor volumen de comercio de México.',
      en: 'Nuevo Laredo is the border customs office with the largest trade volume in Mexico.',
    },
  },
  {
    category: FACT_CATEGORIES.funFact,
    text: {
      es: 'por la aduana de Nuevo Laredo pasan entre 15 y 18 mil cruces al día, de unos 50 mil en toda la frontera norte.',
      en: 'between 15,000 and 18,000 crossings a day go through Nuevo Laredo customs, out of about 50,000 along the entire northern border.',
    },
  },
  {
    category: FACT_CATEGORIES.funFact,
    text: {
      es: 'el Puente Colombia es el único cruce fronterizo entre Nuevo León y Texas.',
      en: 'the Colombia Bridge is the only border crossing between Nuevo León and Texas.',
    },
  },
  {
    category: FACT_CATEGORIES.funFact,
    text: {
      es: 'el Puente III (Comercio Mundial) es exclusivo para carga entre Nuevo Laredo y Laredo, TX.',
      en: 'the World Trade Bridge (Puente III) carries only commercial traffic between Nuevo Laredo and Laredo, TX.',
    },
  },
  {
    category: FACT_CATEGORIES.funFact,
    text: {
      es: 'las claves UN son números de 4 dígitos que identifican a cada material peligroso en el transporte.',
      en: 'UN numbers are 4-digit codes that identify each hazardous material in transport.',
    },
  },
  {
    category: FACT_CATEGORIES.fromTheRoad,
    text: {
      es: 'a un tractocamión sin caja los operadores le dicen "trompo".',
      en: 'in Mexico, drivers call a tractor without a trailer a "trompo" (spinning top).',
    },
  },
  {
    category: FACT_CATEGORIES.fromTheRoad,
    text: {
      es: 'un tráiler no se cansa, pero el operador sí. Por eso en Roelca respetamos sus descansos: un operador descansado es un cruce seguro.',
      en: "a truck never gets tired, but its driver does. That's why Roelca respects rest breaks: a rested driver is a safe crossing.",
    },
  },
  {
    category: FACT_CATEGORIES.roelca,
    text: {
      es: 'Roelca nació en 2009 en Nuevo Laredo como una empresa familiar.',
      en: 'Roelca was founded in 2009 in Nuevo Laredo as a family business.',
    },
  },
];
