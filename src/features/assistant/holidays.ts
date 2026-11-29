import type { BilingualText } from '../../shared/i18n/language';
import { FACT_CATEGORIES } from './facts';
import type { Fact } from './facts';

// DÍAS FESTIVOS BANCARIOS de México y Estados Unidos. El asistente avisa cuando falta un mes o menos, para
// que el cliente adelante pagos y pedimentos.
// ⚠ La lista se mantiene A MANO y llega hasta diciembre de 2027: hay que agregar el año siguiente antes de
// que se acabe (después de la última fecha, el aviso simplemente deja de salir).

type Holiday = {
  /** AAAA-MM-DD. */
  date: string;
  name: BilingualText;
  closedIn: 'mexico' | 'unitedStates' | 'both';
};

export const HOLIDAYS: readonly Holiday[] = [
  { date: '2026-12-25', name: { es: 'Navidad', en: 'Christmas' }, closedIn: 'both' },
  { date: '2027-01-01', name: { es: 'Año Nuevo', en: 'New Year' }, closedIn: 'both' },
  { date: '2027-01-18', name: { es: 'Martin Luther King Jr. Day', en: 'Martin Luther King Jr. Day' }, closedIn: 'unitedStates' },
  { date: '2027-02-01', name: { es: 'Día de la Constitución', en: 'Constitution Day' }, closedIn: 'mexico' },
  { date: '2027-02-15', name: { es: 'Presidents Day', en: 'Presidents Day' }, closedIn: 'unitedStates' },
  { date: '2027-03-15', name: { es: 'Natalicio de Benito Juárez', en: "Benito Juárez's Birthday" }, closedIn: 'mexico' },
  { date: '2027-03-25', name: { es: 'Jueves Santo', en: 'Holy Thursday' }, closedIn: 'mexico' },
  { date: '2027-03-26', name: { es: 'Viernes Santo', en: 'Good Friday' }, closedIn: 'mexico' },
  { date: '2027-05-31', name: { es: 'Memorial Day', en: 'Memorial Day' }, closedIn: 'unitedStates' },
  { date: '2027-06-18', name: { es: 'Juneteenth', en: 'Juneteenth' }, closedIn: 'unitedStates' },
  { date: '2027-07-05', name: { es: 'Independence Day', en: 'Independence Day' }, closedIn: 'unitedStates' },
  { date: '2027-09-06', name: { es: 'Labor Day', en: 'Labor Day' }, closedIn: 'unitedStates' },
  { date: '2027-09-16', name: { es: 'Día de la Independencia', en: 'Independence Day (Mexico)' }, closedIn: 'mexico' },
  { date: '2027-11-02', name: { es: 'Día de Muertos', en: 'Day of the Dead' }, closedIn: 'mexico' },
  { date: '2027-11-15', name: { es: 'Día de la Revolución', en: 'Revolution Day' }, closedIn: 'mexico' },
  { date: '2027-11-25', name: { es: 'Thanksgiving', en: 'Thanksgiving' }, closedIn: 'unitedStates' },
  { date: '2027-12-24', name: { es: 'Navidad (observado)', en: 'Christmas (observed)' }, closedIn: 'unitedStates' },
];

const NOTICE_WINDOW_DAYS = 30;
const MILLISECONDS_PER_DAY = 86_400_000;

const CLOSED_IN_TEXT: Record<Holiday['closedIn'], BilingualText> = {
  mexico: { es: 'en México', en: 'in Mexico' },
  unitedStates: { es: 'en Estados Unidos', en: 'in the United States' },
  both: { es: 'ni en México ni en Estados Unidos', en: 'in Mexico or the United States' },
};

/** El aviso del próximo día festivo si falta un mes o menos; si no, null. */
export const nextHolidayFact = (today: Date): Fact | null => {
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  for (const holiday of HOLIDAYS) {
    // Mediodía local: la zona horaria no mueve la fecha al día anterior.
    const holidayDate = new Date(`${holiday.date}T12:00:00`);
    const daysAway = (holidayDate.getTime() - startOfToday.getTime()) / MILLISECONDS_PER_DAY;

    if (daysAway >= 0 && daysAway <= NOTICE_WINDOW_DAYS) {
      const dateInSpanish = holidayDate.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
      const dateInEnglish = holidayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      const closedIn = CLOSED_IN_TEXT[holiday.closedIn];

      return {
        category: FACT_CATEGORIES.notice,
        text: {
          es: `el ${dateInSpanish} (${holiday.name.es}) no abren los bancos ${closedIn.es}. Si tienes pagos o pedimentos pendientes, adelántalos.`,
          en: `banks are closed ${closedIn.en} on ${dateInEnglish} (${holiday.name.en}). If you have payments or pedimentos due, get them done early.`,
        },
      };
    }
  }

  return null;
};
