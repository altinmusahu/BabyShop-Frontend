import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { useLocale } from 'use-intl';
import { cartQueries } from '../api/queries';
import { cartTotals, type CartTotals } from '../lib/cartTotals';
import { freeShippingThreshold } from '../lib/freeShippingThreshold';
import { cartIdStore } from '../lib/cartIdStore';

export function useCartId(): string | null {
  return useSyncExternalStore(cartIdStore.subscribe, cartIdStore.get);
}

/** The guest's cart, or null before the first item is added. */
export function useCart() {
  const locale = useLocale();
  const cartId = useCartId();
  const query = useQuery({ ...cartQueries.detail(cartId ?? '', locale), enabled: cartId !== null });
  return { query, cartId, cart: cartId ? (query.data ?? null) : null };
}

/** The cart's totals with a delivery method (null: not chosen yet), or null while the cart loads. */
export function useCartTotals(shippingMethodId: string | null = null): CartTotals | null {
  const { cart } = useCart();
  const { data: methods = [] } = useShippingMethods();
  if (!cart) return null;
  return cartTotals(
    cart,
    methods.find((method) => method.id === shippingMethodId),
  );
}

/** Number of articles in the cart (quantities added up), 0 without a cart. */
export function useCartCount(): number {
  const { cart } = useCart();
  return cart?.items.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
}

/** The shipping methods the API offers, in its order. */
export function useShippingMethods() {
  const locale = useLocale();
  return useQuery(cartQueries.shippingMethods(locale));
}

/** Amount from which delivery is free, from the API's shipping methods. */
export function useFreeShippingThreshold(): number | null {
  const locale = useLocale();
  const { data = [] } = useQuery(cartQueries.shippingMethods(locale));
  return freeShippingThreshold(data);
}
