const SHOP_TIME_ZONE = 'Europe/Zurich';
const DAY_MS = 86_400_000;

const format = (isoDate: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(`${locale}-CH`, { timeZone: SHOP_TIME_ZONE, ...options }).format(
    new Date(isoDate),
  );

/** `2027-12-31T22:59:59Z` → `31.12.2027` (Swiss shop time, regional format of the locale). */
export function formatDate(isoDate: string, locale: string): string {
  return format(isoDate, locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** `19.10` — for timelines where the year is obvious. */
export function formatDayMonth(isoDate: string, locale: string): string {
  return format(isoDate, locale, { day: '2-digit', month: '2-digit' });
}

/** `21:14` */
export function formatTime(isoDate: string, locale: string): string {
  return format(isoDate, locale, { hour: '2-digit', minute: '2-digit', hour12: false });
}

/** `mercredi 21 octobre` (`Mittwoch, 21. Oktober`…). */
export function formatWeekdayDate(isoDate: string, locale: string): string {
  return format(isoDate, locale, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** `14 février 2027` */
export function formatLongDate(isoDate: string, locale: string): string {
  return format(isoDate, locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

/** First letter upper case, for dates that start a heading ("Mercredi 21 octobre"). */
export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** What Swiss customers type, `14.02.2027` → the API's `2027-02-14`. Null when not a real date. */
export function parseSwissDate(value: string): string | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const [, day = '', month = '', year = ''] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.getUTCDate() !== Number(day) || date.getUTCMonth() !== Number(month) - 1) return null;
  return date.toISOString().slice(0, 10);
}

/** The API's `2027-02-14` → `14.02.2027`, without any time-zone shift. */
export function toSwissDate(isoDay: string): string {
  const [year = '', month = '', day = ''] = isoDay.slice(0, 10).split('-');
  return `${day}.${month}.${year}`;
}

/** Whole weeks from `now` until a due date (`2027-02-14`), never negative. */
export function weeksUntil(isoDay: string, now: Date = new Date()): number {
  const target = Date.parse(`${isoDay.slice(0, 10)}T12:00:00Z`);
  return Math.max(0, Math.round((target - now.getTime()) / (7 * DAY_MS)));
}
