import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { finishCheckout, paymentStatusQuery } from '../api/placeOrder';

export type PaymentOutcome = 'loading' | 'paid' | 'checking' | 'unpaid';

/**
 * How the payment of an order ended. The provider's answer decides; `?paiement=echec|annule` only
 * tells a customer who gave up from one whose payment is still being confirmed.
 */
export function usePaymentOutcome(orderId: string): PaymentOutcome {
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const gaveUp = params.has('paiement');
  const { data: status, isPending } = useQuery(paymentStatusQuery(orderId));
  // `none`: an order without an online payment, unless opening that payment is what failed.
  const isPaid = status === 'paid' || (status === 'none' && !gaveUp);

  useEffect(() => {
    if (isPaid) finishCheckout(orderId, queryClient);
  }, [isPaid, orderId, queryClient]);

  if (isPending) return 'loading';
  if (isPaid) return 'paid';
  return status === 'failed' || gaveUp ? 'unpaid' : 'checking';
}
