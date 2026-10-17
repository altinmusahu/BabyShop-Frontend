import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { useLocale } from 'use-intl';
import { cartQueries } from '../api/queries';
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

/** Amount from which delivery is free, from the API's shipping methods. */
export function useFreeShippingThreshold(): number | null {
  const locale = useLocale();
  const { data = [] } = useQuery(cartQueries.shippingMethods(locale));
  return freeShippingThreshold(data);
}
