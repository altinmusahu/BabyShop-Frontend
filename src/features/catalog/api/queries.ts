import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { queryKeys, type CatalogQuery, type ProductFilters } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import { withSlugs } from '../lib/categorySlugs';
import {
  ageRangeSchema,
  categoryDetailsSchema,
  categorySchema,
  productDetailsSchema,
  productPageDetailsSchema,
  productPageSchema,
  reviewSchema,
  searchSchema,
} from './schemas';

/** Catalog data changes rarely: keep it fresh for 5 minutes. */
const CATALOG_STALE_TIME = 5 * 60_000;
const HOME_GRID_SIZE = 12;
export const LISTING_PAGE_SIZE = 9;

const bySortOrder = <T extends { sortOrder: number }>(items: T[]) =>
  items.toSorted((a, b) => a.sortOrder - b.sortOrder);

const joined = (values: readonly string[] | undefined) =>
  values && values.length > 0 ? values.join(',') : undefined;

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
        withSlugs(
          await unwrapAs(
            z.array(categorySchema),
            api.GET('/api/categories', { params: { query: { language: locale } }, signal }),
          ),
        ),
      staleTime: CATALOG_STALE_TIME,
    }),

  category: (slug: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.category(slug, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          categoryDetailsSchema,
          pendingApi.GET('/api/categories/by-slug/{slug}', {
            params: { path: { slug }, query: { language: locale } },
            signal,
          }),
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

  /** A category or search listing with filters, sorting and pages (and the facets to filter by). */
  listing: (query: CatalogQuery) =>
    queryOptions({
      queryKey: queryKeys.catalog(query),
      queryFn: ({ signal }) =>
        unwrapAs(
          productPageSchema,
          pendingApi.GET('/api/products', {
            params: {
              query: {
                language: query.locale,
                category: query.category,
                categoryId: query.categoryId,
                subcategory: query.subcategory,
                q: query.q,
                ages: joined(query.ages),
                sizes: joined(query.sizes),
                colors: joined(query.colors),
                materials: joined(query.materials),
                maxPrice: query.maxPrice,
                inStock: query.inStock ? true : undefined,
                isNew: query.isNew ? true : undefined,
                onSale: query.onSale ? true : undefined,
                sort: query.sort,
                page: query.page,
                pageSize: query.pageSize ?? LISTING_PAGE_SIZE,
              },
            },
            signal,
          }),
        ),
      staleTime: CATALOG_STALE_TIME,
      placeholderData: keepPreviousData,
    }),

  /** Cards for a known list of products (favourites, products cited in an article). */
  byIds: (ids: readonly string[], locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.productsByIds(ids, locale),
      queryFn: async ({ signal }) =>
        ids.length === 0
          ? []
          : (
              await unwrapAs(
                productPageSchema,
                pendingApi.GET('/api/products', {
                  params: { query: { language: locale, ids: ids.join(','), pageSize: ids.length } },
                  signal,
                }),
              )
            ).items,
      staleTime: 60_000,
    }),

  /** "Complétez la tenue": what goes with a product. */
  related: (productId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.related(productId, locale),
      queryFn: async ({ signal }) =>
        (
          await unwrapAs(
            productPageSchema,
            pendingApi.GET('/api/products', {
              params: { query: { language: locale, relatedTo: productId, pageSize: 4 } },
              signal,
            }),
          )
        ).items,
      staleTime: CATALOG_STALE_TIME,
    }),

  /** "Souvent achetés ensemble" under the cart. */
  recommendedForCart: (cartId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.recommendations(cartId, locale),
      queryFn: async ({ signal }) =>
        (
          await unwrapAs(
            productPageSchema,
            pendingApi.GET('/api/products', {
              params: { query: { language: locale, recommendedForCart: cartId, pageSize: 4 } },
              signal,
            }),
          )
        ).items,
      staleTime: CATALOG_STALE_TIME,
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

  productById: (productId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.productById(productId, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          productPageDetailsSchema,
          pendingApi.GET('/api/products/{Id}', {
            params: { path: { Id: productId }, query: { language: locale } },
            signal,
          }),
        ),
      staleTime: CATALOG_STALE_TIME,
    }),

  reviews: (productId: string) =>
    queryOptions({
      queryKey: queryKeys.reviews(productId),
      queryFn: ({ signal }) =>
        unwrapAs(
          z.array(reviewSchema),
          api.GET('/api/products/{productId}/reviews', {
            params: { path: { productId } },
            signal,
          }),
        ),
      staleTime: CATALOG_STALE_TIME,
    }),

  search: (q: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.search(q, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          searchSchema,
          pendingApi.GET('/api/search', { params: { query: { language: locale, q } }, signal }),
        ),
      staleTime: CATALOG_STALE_TIME,
      placeholderData: keepPreviousData,
    }),
};
