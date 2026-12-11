import type { LoaderFunctionArgs } from 'react-router';
import { prefetchWithin } from '@/app/prefetch';
import { queryClient } from '@/app/queryClient';
import { catalogQueries } from '@/features/catalog';
import { isLocale } from '@/shared/i18n/config';

/**
 * Loads the header's categories, in parallel with the page's own data, for a short while at most
 * (see `prefetchWithin`). Never throws: a failed request shows its own error state in the component.
 */
export async function shopLoader({ params }: LoaderFunctionArgs) {
  if (!isLocale(params.locale)) return null;
  await prefetchWithin([queryClient.query(catalogQueries.categories(params.locale))]);
  return null;
}
