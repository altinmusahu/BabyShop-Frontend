import { useLocation } from 'react-router';
import { useLocale } from 'use-intl';
import { locales, type Locale } from '@/shared/i18n/config';

const names: Record<Locale, string> = {
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  en: 'English',
};

/** The current page in each language of the shop. */
export function useLanguageLinks() {
  const current = useLocale();
  const { pathname, search } = useLocation();

  return locales.map((locale) => ({
    locale,
    name: names[locale],
    href: `${pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${locale}`)}${search}`,
    current: locale === current,
  }));
}
