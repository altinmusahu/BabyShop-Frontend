import type { Cart, ShippingMethod } from '../api/schemas';

/** What a method costs for this cart: free from its threshold on. */
export function shippingPrice(method: ShippingMethod, subtotal: number): number {
  const { freeShippingThreshold: threshold, price } = method;
  return threshold !== null && subtotal >= threshold ? 0 : price;
}

/** "La Poste Priority" → "Priority", in the shop's four languages. */
export const shortMethodName = (name: string) =>
  name.replace(/^(La Poste|Die Post|La Posta|Swiss Post) /, '');

export type CartTotals = {
  subtotal: number;
  /** `null` until a delivery method is chosen: the total is then without delivery. */
  shipping: { name: string; price: number } | null;
  total: number;
};

/**
 * What the customer sees before ordering, from the cart's subtotal and the chosen delivery method.
 * For display only: the order's own total, the one that is paid, is computed by the API.
 */
export function cartTotals(cart: Cart, method: ShippingMethod | undefined): CartTotals {
  const { subtotal } = cart;
  if (!method) return { subtotal, shipping: null, total: subtotal };
  const price = shippingPrice(method, subtotal);
  return {
    subtotal,
    shipping: { name: method.name ?? '', price },
    total: Math.round((subtotal + price) * 100) / 100,
  };
}
