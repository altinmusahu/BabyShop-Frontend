import { useTranslations } from 'use-intl';
import { Card, CardTitle, ItemThumb, Price } from '@/shared/ui';
import type { Order } from '../api/schemas';
import { OrderTotals } from './OrderTotals';

/** "Articles": each line of the order, then its totals. */
export function OrderItemsCard({ order }: { order: Order }) {
  const t = useTranslations('orders');

  return (
    <Card>
      <CardTitle>{t('itemsTitle')}</CardTitle>
      <ul className="mt-4 flex flex-col">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-4 border-b-2 border-dashed border-line py-4"
          >
            <ItemThumb src={item.imageUrl} seed={item.productId ?? item.id} size="md" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{item.productName}</p>
              <p className="text-ui font-bold text-encre/65">
                {[item.variantName, t('quantity', { count: item.quantity })]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <Price amount={item.lineTotal} className="font-bold" />
          </li>
        ))}
      </ul>
      <OrderTotals order={order} className="mt-5" />
    </Card>
  );
}
