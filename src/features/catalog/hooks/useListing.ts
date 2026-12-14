import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { catalogQueries } from '../api/queries';
import { toCatalogQuery, type CatalogFilters } from '../lib/catalogFilters';

/**
 * Products for a listing's filters. The API filters by category id while the URL has its slug, so
 * a category filter waits for the categories.
 */
export function useListing(scope: { category?: string; q?: string }, filters: CatalogFilters) {
  const locale = useLocale();
  const categories = useQuery(catalogQueries.categories(locale));
  const blocked = filters.category !== null && categories.data === undefined;
  const listing = useQuery({
    ...catalogQueries.listing(toCatalogQuery(locale, scope, filters, categories.data ?? [])),
    enabled: !blocked,
  });

  return {
    listing,
    error: blocked ? categories.error : listing.error,
    retry: () => {
      void (blocked ? categories.refetch() : listing.refetch());
    },
  };
}
