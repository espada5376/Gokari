import { fromZonedTime, formatInTimeZone } from 'date-fns-tz';
import { errors } from './errors';

/** Vérifie qu'un identifiant de fuseau IANA est reconnu par le moteur JavaScript. */
export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('fr-FR', { timeZone: tz });
    return /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)*$/.test(tz);
  } catch {
    return false;
  }
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Convertit une date calendaire (AAAA-MM-JJ) saisie dans le fuseau de
 * l'entreprise en borne UTC (14.2.2). `endOfDay` donne le début du jour suivant
 * (borne exclusive).
 */
export function zonedDayBoundary(
  day: string,
  timeZone: string,
  endOfDay: boolean,
  field: string,
): Date {
  if (!DATE_PATTERN.test(day)) {
    throw errors.validation([{ field, message: 'Date invalide (format attendu : AAAA-MM-JJ).' }]);
  }
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    throw errors.validation([{ field, message: 'Date inexistante.' }]);
  }
  const target = endOfDay ? new Date(Date.UTC(y, m - 1, d + 1)) : check;
  const local = `${target.toISOString().slice(0, 10)}T00:00:00`;
  return fromZonedTime(local, timeZone);
}

export function formatZoned(
  date: Date | string,
  timeZone: string,
  pattern = 'dd/MM/yyyy HH:mm',
): string {
  return formatInTimeZone(date instanceof Date ? date : new Date(date), timeZone, pattern);
}
