import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { OrderStatusPill, orderState, type OrderListItem } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { formatDate } from '@/shared/lib/dates';
import { formatOrderNumber } from '@/shared/lib/orders';
import { Card, CardTitle, Price } from '@/shared/ui';

/** "Dernières commandes": the three latest, each a link to its detail. */
export function RecentOrders({ orders }: { orders: readonly OrderListItem[] }) {
  const t = useTranslations('accountPages');
  const locale = useLocale();

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-4">
        <CardTitle>{t('recentOrders')}</CardTitle>
        <Link to={paths.orders(locale)} className="link text-ui">
          {t('seeAll')}
        </Link>
      </div>
      <ul className="mt-3 flex flex-col">
        {orders.slice(0, 3).map((order) => (
          <li key={order.id}>
            <Link
              to={paths.order(locale, String(order.orderNumber))}
              className="grid grid-cols-2 items-center gap-x-4 gap-y-2 border-b-2 border-dashed border-line py-4 last:border-b-0 hover:bg-lilas sm:grid-cols-[1fr_1fr_auto_auto]"
            >
              <span className="font-extrabold">{formatOrderNumber(order.orderNumber)}</span>
              <span className="text-encre/80 tabular-nums">
                {formatDate(order.placedAt ?? order.createdAt, locale)}
              </span>
              <OrderStatusPill state={orderState(order)} />
              <Price amount={order.grandTotal} className="justify-self-end font-extrabold" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
