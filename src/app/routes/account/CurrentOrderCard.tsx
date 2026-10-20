import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import {
  doneCount,
  orderQueries,
  OrderStatusPill,
  orderState,
  type OrderListItem,
} from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { formatChf } from '@/shared/lib/money';
import { formatOrderNumber } from '@/shared/lib/orders';
import { buttonVariants, SegmentedProgress } from '@/shared/ui';

/** The order on its way, on Soleil tint: status, progress and the way to follow it. */
export function CurrentOrderCard({ order }: { order: OrderListItem }) {
  const t = useTranslations('accountPages');
  const tOrders = useTranslations('orders');
  const locale = useLocale();
  const number = String(order.orderNumber);
  const detail = useQuery(orderQueries.byNumber(number, locale));
  const steps = detail.data?.tracking?.steps ?? [];

  return (
    <section
      aria-labelledby="current-order"
      className="flex flex-col gap-4 rounded-card bg-tint-soleil p-6 sm:p-7"
    >
      <OrderStatusPill state={orderState(order)} className="self-start bg-white" />
      <h2 id="current-order" className="text-heading font-medium">
        {t('orderTitle', { number: formatOrderNumber(order.orderNumber) })}
      </h2>
      <p className="text-encre/80">
        {t('orderSummary', { count: order.itemCount, total: formatChf(order.grandTotal) })}
      </p>
      {steps.length > 0 && (
        <SegmentedProgress done={doneCount(steps)} total={steps.length} label={t('progress')} />
      )}
      <div className="flex flex-wrap gap-3 pt-1">
        <Link to={paths.trackResult(locale, number)} className={buttonVariants()}>
          {tOrders('track')}
        </Link>
        <Link
          to={paths.order(locale, number)}
          className={buttonVariants({ variant: 'ghost', className: 'bg-white ring-0' })}
        >
          {t('seeDetail')}
        </Link>
      </div>
    </section>
  );
}
