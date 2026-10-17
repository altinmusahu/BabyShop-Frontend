import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { queryKeys, type ProductFilters } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import { ageRangeSchema, categorySchema, productDetailsSchema, productPageSchema } from './schemas';

/** Catalog data changes rarely: keep it fresh for 5 minutes. */
const CATALOG_STALE_TIME = 5 * 60_000;
const HOME_GRID_SIZE = 12;

const bySortOrder = <T extends { sortOrder: number }>(items: T[]) =>
  items.toSorted((a, b) => a.sortOrder - b.sortOrder);

export const catalogQueries = {
  ageRanges: () =>
    queryOptions({
      queryKey: queryKeys.ageRanges(),
      queryFn: async ({ signal }) =>
        bySortOrder(
          await unwrapAs(z.array(ageRangeSchema), api.GET('/api/age-ranges', { signal })),
        ),
      staleTime: CATALOG_STALE_TIME,
    }),

  categories: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.categories(locale),
      queryFn: async ({ signal }) =>
        bySortOrder(
          await unwrapAs(
            z.array(categorySchema),
            api.GET('/api/categories', { params: { query: { language: locale } }, signal }),
          ),
        ),
      staleTime: CATALOG_STALE_TIME,
    }),

  /** The home grid: first products for a category and/or age, as the API orders them. */
  products: (filters: ProductFilters) =>
    queryOptions({
      queryKey: queryKeys.products(filters),
      queryFn: ({ signal }) =>
        unwrapAs(
          productPageSchema,
          pendingApi.GET('/api/products', {
            params: {
              query: {
                language: filters.locale,
                categoryId: filters.categoryId,
                ageRange: filters.ageRange,
                pageSize: HOME_GRID_SIZE,
              },
            },
            signal,
          }),
        ),
      staleTime: CATALOG_STALE_TIME,
      // Keep the current grid on screen while another filter loads.
      placeholderData: keepPreviousData,
    }),

  product: (productId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.product(productId, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          productDetailsSchema,
          api.GET('/api/products/{id}', {
            params: { path: { id: productId }, query: { language: locale } },
            signal,
          }),
        ),
      staleTime: CATALOG_STALE_TIME,
    }),
};
