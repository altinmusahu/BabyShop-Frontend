import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod/mini';
import { useLocale } from 'use-intl';
import { forgetCart } from '@/features/cart';
import { api, pendingApi, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { splitStreet } from '@/shared/lib/address';
import { checkoutDraft, type DraftAddress, type PaymentMethod } from '../lib/checkoutDraft';

const placedSchema = z.object({ id: z.string() });
const paymentSessionSchema = z.object({
  status: z.enum(['paid', 'redirect']),
  redirectUrl: z.nullable(z.string()),
});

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

type PlaceOrderInput = { cartId: string; method: PaymentMethod; giftCardCode: string | null };

/**
 * Places the order from the draft, then opens the payment. When the provider pays on its own page
 * (TWINT app, card form), the browser goes there and comes back to the confirmation.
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
      const session = await unwrapAs(
        paymentSessionSchema,
        pendingApi.POST('/api/orders/{id}/payment-session', {
          params: { path: { id } },
          body: {
            method,
            voucherCode: giftCardCode,
            returnUrl: `${window.location.origin}/${locale}/commande/merci/${id}`,
          },
        }),
      );
      return {
        orderId: id,
        redirectUrl: session.status === 'redirect' ? session.redirectUrl : null,
      };
    },
    onSuccess: ({ redirectUrl }) => {
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
      forgetCart();
      checkoutDraft.clear();
      void queryClient.invalidateQueries({ queryKey: queryKeys.carts() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.account() });
    },
  });
}
