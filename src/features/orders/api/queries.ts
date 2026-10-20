import { queryOptions, useMutation } from '@tanstack/react-query';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { toApiError } from '@/shared/api/errors';
import { queryKeys } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import { lookupSchema, orderPageSchema, orderSchema, trackingSchema } from './schemas';

export const orderQueries = {
  /** The customer's orders, newest first. */
  mine: (userId: string) =>
    queryOptions({
      queryKey: queryKeys.orders(userId),
      queryFn: async ({ signal }) =>
        (
          await unwrapAs(
            orderPageSchema,
            api.GET('/api/orders', { params: { query: { userId, pageSize: 50 } }, signal }),
          )
        ).items,
    }),

  /** An order of the signed-in customer, by the number they know (`10248`). */
  byNumber: (orderNumber: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.orderByNumber(orderNumber, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          orderSchema,
          pendingApi.GET('/api/orders/by-number/{orderNumber}', {
            params: { path: { orderNumber }, query: { language: locale } },
            signal,
          }),
        ),
    }),

  /** Right after payment: the order the confirmation page shows. */
  byId: (orderId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.order(orderId, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          orderSchema,
          api.GET('/api/orders/{id}', { params: { path: { id: orderId } }, signal }),
        ),
    }),

  tracking: (orderNumber: string, code: string | null, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.tracking(orderNumber, code, locale),
      queryFn: ({ signal }) =>
        unwrapAs(
          trackingSchema,
          pendingApi.GET('/api/orders/tracking/{orderNumber}', {
            params: { path: { orderNumber }, query: { language: locale, code: code ?? undefined } },
            signal,
          }),
        ),
      refetchInterval: 5 * 60_000,
    }),
};

/** "Suivre ma commande" without an account: number + e-mail or postal code → access code. */
export function useOrderLookup() {
  return useMutation({
    mutationFn: (input: { orderNumber: string; emailOrPostalCode: string }) =>
      unwrapAs(lookupSchema, pendingApi.POST('/api/orders/lookup', { body: input })),
  });
}

/** Downloads the invoice PDF (it needs the customer's token, so it is fetched, not linked). */
export function useDownloadInvoice() {
  return useMutation({
    mutationFn: async ({
      orderId,
      orderNumber,
      locale,
    }: {
      orderId: string;
      orderNumber: number;
      locale: Locale;
    }) => {
      const { data, response } = await pendingApi.GET('/api/orders/{id}/invoice', {
        params: { path: { id: orderId }, query: { language: locale } },
        parseAs: 'blob',
      });
      if (!response.ok || !(data instanceof Blob)) throw toApiError(response.status, undefined);
      const url = URL.createObjectURL(data);
      const link = Object.assign(document.createElement('a'), {
        href: url,
        download: `facture-BB-${String(orderNumber)}.pdf`,
      });
      link.click();
      URL.revokeObjectURL(url);
    },
  });
}
