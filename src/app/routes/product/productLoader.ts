import type { LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { catalogQueries } from '@/features/catalog';
import { isLocale } from '@/shared/i18n/config';

const ignore = () => undefined;

/** The product (for the first paint and the LCP image) and the age ranges. Never throws. */
export async function productLoader({ params }: LoaderFunctionArgs) {
  if (!isLocale(params.locale) || !params.slug) return null;
  await Promise.all([
    queryClient.query(catalogQueries.productBySlug(params.slug, params.locale)).catch(ignore),
    queryClient.query(catalogQueries.ageRanges()).catch(ignore),
  ]);
  return null;
}
