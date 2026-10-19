import type { Locale } from './config';

/**
 * Every storefront URL is built here, so localized path segments can change in one place.
 * Pages that are not built yet still get their final address.
 */
export const paths = {
  home: (locale: Locale) => `/${locale}`,
  category: (locale: Locale, slug: string) => `/${locale}/c/${slug}`,
  product: (locale: Locale, slug: string) => `/${locale}/p/${slug}`,
  search: (locale: Locale) => `/${locale}/recherche`,
  checkout: (locale: Locale) => `/${locale}/commande`,
  birthList: (locale: Locale) => `/${locale}/liste`,
};

/** Home with the product filters of its "Les plus aimés" grid, e.g. `/fr?categorie=sommeil#produits`. */
export function homeWithFilters(
  locale: Locale,
  filters: { categorie?: string | null; age?: string | null },
): string {
  const params = new URLSearchParams();
  if (filters.categorie) params.set('categorie', filters.categorie);
  if (filters.age) params.set('age', filters.age);
  const query = params.toString();
  return `${paths.home(locale)}${query ? `?${query}` : ''}#produits`;
}
