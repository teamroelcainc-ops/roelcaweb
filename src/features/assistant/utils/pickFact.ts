import type { LiveData } from '../../../shared/liveData/liveDataSchema';
import { FACT_CATEGORIES, FACTS } from '../facts';
import type { Fact } from '../facts';
import { nextHolidayFact } from '../holidays';

// Qué dato muestra el asistente. Igual que la página actual: de vez en cuando el aviso del próximo día
// festivo; de vez en cuando un dato «de ahora» (espera en puentes, alerta de clima); y si no, cualquiera.

/** Nombre de cada puente en inglés (el servidor los manda en español). */
const BRIDGE_NAMES_IN_ENGLISH: Readonly<Record<string, string>> = {
  'Puente III': 'World Trade Bridge',
  'Puente Colombia': 'Colombia Bridge',
};

const HOLIDAY_CHANCE = 0.35;
const LIVE_FACT_CHANCE = 0.35;
const MAX_ATTEMPTS = 8;

/** Datos que salen de lo que pasa ahora: espera para carga en los puentes y alerta de clima. */
export const buildLiveFacts = (liveData: LiveData): Fact[] => {
  const facts: Fact[] = [];

  if (liveData.bridgeWaits.length > 0) {
    const waitsInSpanish = liveData.bridgeWaits.map((bridge) => `${bridge.name}: ${bridge.minutes} min`).join(', ');
    const waitsInEnglish = liveData.bridgeWaits
      .map((bridge) => `${BRIDGE_NAMES_IN_ENGLISH[bridge.name] ?? bridge.name}: ${bridge.minutes} min`)
      .join(', ');

    facts.push({
      category: FACT_CATEGORIES.bridges,
      text: { es: `la espera actual para carga es de ${waitsInSpanish}.`, en: `the current commercial wait is ${waitsInEnglish}.` },
    });
  }

  if (liveData.weather?.alert) {
    facts.push({ category: FACT_CATEGORIES.weather, text: liveData.weather.alert });
  }

  return facts;
};

type PickFactOptions = {
  liveData: LiveData;
  today: Date;
  /** El dato que se está mostrando, para no repetirlo. */
  previous: Fact | null;
  /** Número al azar entre 0 y 1 (Math.random). Las pruebas pasan uno fijo. */
  random: () => number;
};

const pickOnce = ({ liveData, today, random }: PickFactOptions): Fact => {
  const holidayFact = nextHolidayFact(today);
  if (holidayFact && random() < HOLIDAY_CHANCE) return holidayFact;

  const liveFacts = buildLiveFacts(liveData);
  const pool = liveFacts.length > 0 && random() < LIVE_FACT_CHANCE ? liveFacts : [...liveFacts, ...FACTS];
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));

  // FACTS nunca está vacía, así que siempre hay al menos un dato.
  return pool[index] ?? FACTS[0] ?? { category: FACT_CATEGORIES.roelca, text: { es: '', en: '' } };
};

/** El siguiente dato a mostrar; procura que no sea el mismo que el anterior. */
export const pickFact = (options: PickFactOptions): Fact => {
  let fact = pickOnce(options);

  for (let attempt = 1; attempt < MAX_ATTEMPTS && fact.text.es === options.previous?.text.es; attempt += 1) {
    fact = pickOnce(options);
  }

  return fact;
};
