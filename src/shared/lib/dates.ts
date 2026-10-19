const SHOP_TIME_ZONE = 'Europe/Zurich';

/** `2027-12-31T22:59:59Z` → `31.12.2027` (Swiss shop time, regional format of the locale). */
export function formatDate(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(`${locale}-CH`, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: SHOP_TIME_ZONE,
  }).format(new Date(isoDate));
}
