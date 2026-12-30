import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { api, unwrapAs } from '@/shared/api/client';
import { ApiError } from '@/shared/api/errors';
import { queryKeys } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import { cartIdStore } from '../lib/cartIdStore';
import { cartSchema, shippingMethodSchema, type Cart } from './schemas';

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
