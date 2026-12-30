import { z } from 'zod/mini';

const STORAGE_KEY = 'babyin.awaitingPayment';
const schema = z.object({ orderId: z.string(), cartId: z.string() });
export type AwaitingPayment = z.output<typeof schema>;

let current: AwaitingPayment | null = null;

/**
 * The order being paid and the cart it came from, so the cart is emptied once the payment is
 * confirmed and not before. In localStorage: the TWINT app may come back in another tab.
 */
export const awaitingPayment = {
  get: (): AwaitingPayment | null => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? schema.parse(JSON.parse(raw)) : current;
    } catch {
      return current;
    }
  },

  set: (value: AwaitingPayment) => {
    current = value;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Remembered for this page only.
    }
  },

  clear: () => {
    current = null;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing stored.
    }
  },
};
