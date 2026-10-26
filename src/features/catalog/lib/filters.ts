import type { ProductFilters } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import type { Category } from '../api/schemas';

/** The home grid's filters as they appear in the URL: `?categorie=sommeil&age=0-3`. */
export type FilterSelection = { categorie: string | null; age: string | null };

export function readFilters(searchParams: URLSearchParams): FilterSelection {
  return { categorie: searchParams.get('categorie'), age: searchParams.get('age') };
}

/** URL selection → API filters. An unknown category id is ignored rather than failing. */
export function toProductFilters(
  locale: Locale,
  selection: FilterSelection,
  categories: readonly Category[],
): ProductFilters {
  const category = categories.find((candidate) => candidate.categoryId === selection.categorie);
  return { locale, categoryId: category?.categoryId, ageRange: selection.age ?? undefined };
}
