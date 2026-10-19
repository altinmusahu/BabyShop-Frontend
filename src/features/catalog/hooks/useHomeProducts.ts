import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { catalogQueries } from '../api/queries';
import { toProductFilters } from '../lib/filters';
import { useProductFilters } from './useProductFilters';

/** Products of the home grid for the filters in the URL. */
export function useHomeProducts() {
  const locale = useLocale();
  const { selection } = useProductFilters();
  const categories = useQuery(catalogQueries.categories(locale));
  const filters = toProductFilters(locale, selection, categories.data ?? []);

  return useQuery({ ...catalogQueries.products(filters), enabled: categories.isSuccess });
}
