import type { LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { catalogQueries, readFilters, toProductFilters } from '@/features/catalog';
import { isLocale } from '@/shared/i18n/config';

const ignore = () => undefined;

/**
 * Loads the home page's catalog before it renders, so the grid appears without a skeleton flash.
 * Runs again when the filters in the URL change. Never throws: components show load errors.
 */
export async function homeLoader({ params, request }: LoaderFunctionArgs) {
  if (!isLocale(params.locale)) return null;
  const locale = params.locale;

  const [categories] = await Promise.all([
    queryClient.query(catalogQueries.categories(locale)).catch(() => []),
    queryClient.query(catalogQueries.ageRanges()).catch(ignore),
  ]);

  const selection = readFilters(new URL(request.url).searchParams);
  await queryClient
    .query(catalogQueries.products(toProductFilters(locale, selection, categories)))
    .catch(ignore);
  return null;
}
