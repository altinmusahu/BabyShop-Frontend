import { useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { useAddManyToCart } from '@/features/cart';
import { orderQueries } from '@/features/orders';
import { userMessage } from '@/shared/api/errors';
import { Button, useToast } from '@/shared/ui';

/** "Racheter": puts the order's articles back in the cart, in the same sizes. */
export function ReorderButton({ orderNumber }: { orderNumber: string }) {
  const t = useTranslations('orders');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const toast = useToast();
  const queryClient = useQueryClient();
  const addMany = useAddManyToCart();

  return (
    <Button
      className="min-h-11"
      loading={addMany.isPending}
      onClick={() => {
        void queryClient
          .query(orderQueries.byNumber(orderNumber, locale))
          .then((order) => {
            const items = order.items.flatMap((item) =>
              item.productVariantId
                ? [{ variantId: item.productVariantId, quantity: item.quantity }]
                : [],
            );
            addMany.mutate(items, {
              onSuccess: (count) => {
                toast(t('boughtAgain', { count }));
              },
              onError: (error) => {
                toast(userMessage(error, tErrors));
              },
            });
          })
          .catch((error: unknown) => {
            toast(userMessage(error, tErrors));
          });
      }}
    >
      {t('buyAgain')}
    </Button>
  );
}
