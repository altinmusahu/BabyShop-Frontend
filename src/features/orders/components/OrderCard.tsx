import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { formatOrderNumber } from '@/shared/lib/orders';
import { Card, ItemThumb, Price } from '@/shared/ui';
import type { OrderListItem } from '../api/schemas';
import { orderState } from '../lib/orderStatus';
import { OrderStatusPill } from './OrderStatusPill';

type OrderCardProps = {
  order: OrderListItem;
  /** Buttons that fit the order's state (track, detail, return, invoice, buy again, review). */
  actions: ReactNode;
};

/** One order in "Mes commandes": number, date, status, pictures, total and what can be done. */
export function OrderCard({ order, actions }: OrderCardProps) {
  const t = useTranslations('orders');
  const locale = useLocale();

  return (
    <Card padding="md" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-heading font-medium">{formatOrderNumber(order.orderNumber)}</h2>
          <p className="text-ui font-bold text-encre/65">
            {t('orderedOn', {
              date: formatDate(order.placedAt ?? order.createdAt, locale),
              count: order.itemCount,
            })}
          </p>
        </div>
        <OrderStatusPill state={orderState(order)} />
      </div>
      <ul aria-label={t('itemsLabel')} className="flex flex-wrap gap-3">
        {order.imageUrls.map((src, index) => (
          <li key={`${src}-${String(index)}`}>
            <ItemThumb src={src} seed={`${order.id}${String(index)}`} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Price amount={order.grandTotal} className="text-body font-bold" />
        <div className="flex flex-wrap justify-end gap-2.5">{actions}</div>
      </div>
    </Card>
  );
}
