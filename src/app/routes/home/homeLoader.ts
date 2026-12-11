import type { LoaderFunctionArgs } from 'react-router';
import { prefetchWithin } from '@/app/prefetch';
import { queryClient } from '@/app/queryClient';
import { catalogQueries, readFilters, toProductFilters } from '@/features/catalog';
import { isLocale } from '@/shared/i18n/config';

/**
 * Starts the home page's catalog requests and waits for them a short while at most (see
 * `prefetchWithin`), so a healthy API shows the grid without a skeleton flash while a slow or
 * failing one never blocks the page: each section shows its own skeleton or error instead.
 * Runs again when the filters in the URL change. Never throws.
 */
export async function homeLoader({ params, request }: LoaderFunctionArgs) {
  if (!isLocale(params.locale)) return null;
  const locale = params.locale;
  const selection = readFilters(new URL(request.url).searchParams);

  const categories = queryClient.query(catalogQueries.categories(locale));
  // The category filter in the URL needs the categories; without them, load the unfiltered grid.
  const products = categories
    .catch(() => [])
    .then((loaded) =>
      queryClient.query(catalogQueries.products(toProductFilters(locale, selection, loaded))),
    );

  await prefetchWithin([categories, queryClient.query(catalogQueries.ageRanges()), products]);
  return null;
}
