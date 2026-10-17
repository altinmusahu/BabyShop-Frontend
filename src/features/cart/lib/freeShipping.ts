/**
 * "CHF X left for free delivery" — the only arithmetic the browser does with money, and only on
 * values the API sends (cart subtotal and the shipping method's free-shipping threshold).
 */
export function freeShippingProgress(subtotal: number, threshold: number) {
  const remaining = Math.max(0, Math.round((threshold - subtotal) * 100) / 100);
  const ratio = threshold > 0 ? Math.min(1, Math.max(0, subtotal / threshold)) : 1;
  return { remaining, ratio };
}
