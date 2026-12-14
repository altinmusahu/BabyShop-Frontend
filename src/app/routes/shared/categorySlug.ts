import { queryClient } from '@/app/queryClient';
import { catalogQueries, findCategory } from '@/features/catalog';
import { locales, type Locale } from '@/shared/i18n/config';

/** The categories already loaded, whatever their age, or a request for them. Never throws. */
const loadCategories = (locale: Locale) =>
  queryClient.query({ ...catalogQueries.categories(locale), staleTime: 'static' }).catch(() => []);

/**
 * The slug `?categorie=` should have in this language. It differs from the one in the URL after
 * switching language (`clothing` → `vetements-pour-bebe`) and in older links, which have the
 * category's id. Null when no category matches.
 */
export async function categorySlugFor(locale: Locale, value: string): Promise<string | null> {
  const categories = await loadCategories(locale);
  const match = findCategory(categories, value);
  if (match || categories.length === 0) return match?.slug ?? null;

  const others = await Promise.all(locales.filter((other) => other !== locale).map(loadCategories));
  const translated = findCategory(others.flat(), value);
  return translated ? (findCategory(categories, translated.categoryId)?.slug ?? null) : null;
}
