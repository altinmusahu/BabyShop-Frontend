import { hasLocale } from 'use-intl';

export const locales = ['fr', 'de', 'it', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'fr';
export const timeZone = 'Europe/Zurich';

export function isLocale(value: string | undefined): value is Locale {
  return hasLocale(locales, value);
}

/** First of the visitor's browser languages that the shop speaks, French otherwise. */
export function preferredLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.slice(0, 2).toLowerCase();
    if (isLocale(base)) return base;
  }
  return defaultLocale;
}
