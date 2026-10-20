import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { ApiError } from '@/shared/api/errors';
import { queryKeys } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import { cartIdStore } from '../lib/cartIdStore';
import { cartSchema, quoteSchema, shippingMethodSchema, type Cart } from './schemas';

export const cartQueries = {
  detail: (cartId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.cart(cartId, locale),
      queryFn: async ({ signal }): Promise<Cart | null> => {
        try {
          return await unwrapAs(
            cartSchema,
            api.GET('/api/carts/{id}', {
              params: { path: { id: cartId }, query: { language: locale } },
              signal,
            }),
          );
        } catch (error) {
          // The remembered cart is gone (expired, or belongs to someone else): start afresh.
          if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
            cartIdStore.set(null);
            return null;
          }
          throw error;
        }
      },
    }),

  /** Totals for the cart, with the chosen delivery method (or the default one). */
  quote: (cartId: string, locale: Locale, shippingMethodId: string | null) =>
    queryOptions({
      queryKey: queryKeys.cartQuote(cartId, locale, shippingMethodId),
      queryFn: ({ signal }) =>
        unwrapAs(
          quoteSchema,
          pendingApi.GET('/api/carts/{id}/quote', {
            params: {
              path: { id: cartId },
              query: { language: locale, shippingMethodId: shippingMethodId ?? undefined },
            },
            signal,
          }),
        ),
      // Keep the last totals on screen while a change is being recomputed.
      placeholderData: (previous) => previous,
    }),

  shippingMethods: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.shippingMethods(locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          z.array(shippingMethodSchema),
          api.GET('/api/shipping-methods', { params: { query: { language: locale } }, signal }),
        ),
      staleTime: 30 * 60_000,
    }),
};
