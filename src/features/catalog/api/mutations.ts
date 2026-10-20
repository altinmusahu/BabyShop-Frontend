import { useMutation } from '@tanstack/react-query';
import { pendingApi, unwrap } from '@/shared/api/client';

/** "M'avertir du retour": an e-mail when a sold-out size is back. */
export function useStockAlert() {
  return useMutation({
    mutationFn: ({ variantId, email }: { variantId: string; email: string }) =>
      unwrap(
        pendingApi.POST('/api/variants/{variantId}/stock-alerts', {
          params: { path: { variantId } },
          body: { email },
        }),
      ),
  });
}
