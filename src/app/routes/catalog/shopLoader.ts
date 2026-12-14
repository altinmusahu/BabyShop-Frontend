import { redirect, type LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import {
  catalogQueries,
  readCatalogFilters,
  toCatalogQuery,
  writeCatalogFilters,
} from '@/features/catalog';
import { isLocale } from '@/shared/i18n/config';
import { paths } from '@/shared/i18n/paths';
import { categorySlugFor } from '../shared/categorySlug';

const ignore = () => undefined;

/**
 * Age ranges and the first page of products, in parallel. A category from another language or an
 * older link is redirected to its slug in this one; a failed request never throws.
 */
export async function shopLoader({ params, request }: LoaderFunctionArgs) {
  if (!isLocale(params.locale)) return null;
  const locale = params.locale;
  const { searchParams } = new URL(request.url);
  const filters = readCatalogFilters(searchParams);

  if (filters.category) {
    const category = await categorySlugFor(locale, filters.category);
    if (category && category !== filters.category) {
      const search = writeCatalogFilters({ ...filters, category }, searchParams);
      throw redirect(`${paths.shop(locale)}?${search}`);
    }
  }

  const categories = queryClient.getQueryData(catalogQueries.categories(locale).queryKey) ?? [];
  // Without the categories, the filter cannot be applied yet: the listing loads it when they arrive.
  const listingReady = !filters.category || categories.length > 0;
  await Promise.all([
    queryClient.query(catalogQueries.ageRanges()).catch(ignore),
    listingReady &&
      queryClient
        .query(catalogQueries.listing(toCatalogQuery(locale, {}, filters, categories)))
        .catch(ignore),
  ]);
  return null;
}
