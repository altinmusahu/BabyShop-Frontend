import { useSyncExternalStore } from 'react';
import { checkoutDraft, type CheckoutDraft } from '../lib/checkoutDraft';

/** The checkout draft, re-rendering when any step changes it. */
export function useCheckoutDraft(): CheckoutDraft {
  return useSyncExternalStore(checkoutDraft.subscribe, checkoutDraft.get);
}
