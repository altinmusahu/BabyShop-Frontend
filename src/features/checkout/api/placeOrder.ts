import { queryOptions, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { useLocale } from 'use-intl';
import { cartIdStore, forgetCart } from '@/features/cart';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { ApiError } from '@/shared/api/errors';
import { queryKeys } from '@/shared/api/keys';
import type { Locale } from '@/shared/i18n/config';
import { paths } from '@/shared/i18n/paths';
import { splitStreet } from '@/shared/lib/address';
import { awaitingPayment } from '../lib/awaitingPayment';
import { checkoutDraft, type DraftAddress, type PaymentMethod } from '../lib/checkoutDraft';

const placedSchema = z.object({ id: z.string() });
const paymentSessionSchema = z.object({
  status: z.enum(['paid', 'redirect']),
  redirectUrl: z.nullable(z.string()),
});
const paymentStatusSchema = z.object({ status: z.enum(['paid', 'pending', 'failed', 'none']) });

/** VoucherResponseDto: a babyin gift card's balance. */
const voucherSchema = z.object({
  code: z.string(),
  balance: z.number(),
  status: z.string(),
  expiresAt: z.nullable(z.string()),
});

export const voucherQuery = (code: string) =>
  queryOptions({
    queryKey: queryKeys.voucher(code),
    queryFn: ({ signal }) =>
      unwrapAs(
        voucherSchema,
        api.GET('/api/vouchers/{code}', { params: { path: { code } }, signal }),
      ),
    retry: false,
  });

const toOrderAddress = (address: DraftAddress, phone: string) => ({
  firstName: address.firstName,
  lastName: address.lastName,
  company: address.company || null,
  ...splitStreet(address.streetLine),
  addressLine2: address.complement || null,
  postalCode: address.postalCode,
  city: address.city,
  countryCode: address.countryCode,
  phoneNumber: phone || null,
});

type OpenPaymentInput = {
  orderId: string;
  method: PaymentMethod | 'Any';
  giftCardCode: string | null;
  locale: Locale;
};

/** The payment provider's page to send the customer to, or `null` when there is nothing to pay. */
async function openPayment({ orderId, method, giftCardCode, locale }: OpenPaymentInput) {
  const session = await unwrapAs(
    paymentSessionSchema,
    pendingApi.POST('/api/orders/{id}/payment-session', {
      params: { path: { id: orderId } },
      body: {
        method,
        voucherCode: giftCardCode,
        returnUrl: `${window.location.origin}${paths.confirmation(locale, orderId)}`,
      },
    }),
  );
  return session.status === 'redirect' ? session.redirectUrl : null;
}

const POLL_MS = 3_000;
const MAX_POLLS = 40;

/** Whether the provider confirmed the order's payment. Asks again for two minutes while it has not. */
export const paymentStatusQuery = (orderId: string) =>
  queryOptions({
    queryKey: queryKeys.paymentStatus(orderId),
    queryFn: async ({ signal }) => {
      try {
        const { status } = await unwrapAs(
          paymentStatusSchema,
          pendingApi.GET('/api/orders/{id}/payment-session', {
            params: { path: { id: orderId } },
            signal,
          }),
        );
        return status;
      } catch (error) {
        // Online payment is not set up on this server.
        if (error instanceof ApiError && (error.status === 404 || error.status === 405)) {
          return 'none';
        }
        throw error;
      }
    },
    staleTime: 0,
    refetchInterval: ({ state }) =>
      (state.data === undefined || state.data === 'pending') &&
      state.dataUpdateCount + state.errorUpdateCount < MAX_POLLS
        ? POLL_MS
        : false,
  });

/** The order is paid: the next visit starts with a new cart and an empty checkout. */
export function finishCheckout(orderId: string, queryClient: QueryClient) {
  const awaiting = awaitingPayment.get();
  if (awaiting?.orderId !== orderId) return;
  // A cart started since then (another tab) is not the one that was paid.
  if (cartIdStore.get() === awaiting.cartId) forgetCart();
  checkoutDraft.clear();
  awaitingPayment.clear();
  void queryClient.invalidateQueries({ queryKey: queryKeys.carts() });
  void queryClient.invalidateQueries({ queryKey: queryKeys.account() });
}

type PlaceOrderInput = { cartId: string; method: PaymentMethod; giftCardCode: string | null };

/**
 * Places the order from the draft, then opens the payment. The provider pays on its own page (TWINT
 * app, card form): the browser goes there and comes back to the confirmation page, which checks it.
 */
export function usePlaceOrder() {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ cartId, method, giftCardCode }: PlaceOrderInput) => {
      const { contact, shipping } = checkoutDraft.get();
      if (!contact || !shipping) throw new Error('Checkout draft is incomplete.');
      const shippingAddress = toOrderAddress(shipping.address, contact.phone);
      const { id } = await unwrapAs(
        placedSchema,
        pendingApi.POST('/api/orders', {
          body: {
            cartId,
            email: contact.email,
            language: locale,
            shippingMethodId: shipping.methodId,
            shippingAddress,
            billingAddress: shipping.billing
              ? toOrderAddress(shipping.billing, contact.phone)
              : shippingAddress,
            isGift: shipping.isGift,
            giftMessage: shipping.isGift ? shipping.giftMessage || null : null,
            customerNote: null,
            paymentMethod: method,
            newsletter: contact.newsletter,
          },
        }),
      );
      awaitingPayment.set({ orderId: id, cartId });
      try {
        const redirectUrl = await openPayment({ orderId: id, method, giftCardCode, locale });
        return { orderId: id, redirectUrl, unpaid: false };
      } catch {
        // The order exists now: its page offers to pay again, instead of placing it a second time.
        return { orderId: id, redirectUrl: null, unpaid: true };
      }
    },
    onSuccess: ({ orderId, redirectUrl, unpaid }) => {
      if (redirectUrl) window.location.assign(redirectUrl);
      else if (!unpaid) finishCheckout(orderId, queryClient);
    },
  });
}

/** Pays an order whose payment did not go through, with any method the provider offers. */
export function useRetryPayment(orderId: string) {
  const locale = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => openPayment({ orderId, method: 'Any', giftCardCode: null, locale }),
    onSuccess: (redirectUrl) => {
      if (redirectUrl) window.location.assign(redirectUrl);
      // Already paid after all: the page only has to notice.
      else return queryClient.invalidateQueries({ queryKey: queryKeys.paymentStatus(orderId) });
    },
  });
}
