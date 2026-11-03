import type { LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { catalogQueries, readCatalogFilters, toCatalogQuery } from '@/features/catalog';
import { isLocale } from '@/shared/i18n/config';

const ignore = () => undefined;

/** Age ranges and the first page of products, in parallel. Never throws. */
export async function shopLoader({ params, request }: LoaderFunctionArgs) {
  if (!isLocale(params.locale)) return null;
  const filters = readCatalogFilters(new URL(request.url).searchParams);
  await Promise.all([
    queryClient.query(catalogQueries.ageRanges()).catch(ignore),
    queryClient
      .query(catalogQueries.listing(toCatalogQuery(params.locale, {}, filters)))
      .catch(ignore),
  ]);
  return null;
}
