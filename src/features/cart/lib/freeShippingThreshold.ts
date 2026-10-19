import type { ShippingMethod } from '../api/schemas';

/**
 * "Livraison offerte dès CHF 80" refers to the standard (cheapest) method: its threshold is the
 * one the shop advertises. Null when no method ever ships for free.
 */
export function freeShippingThreshold(methods: readonly ShippingMethod[]): number | null {
  const standard = methods.toSorted((a, b) => a.price - b.price)[0];
  return standard?.freeShippingThreshold ?? null;
}
