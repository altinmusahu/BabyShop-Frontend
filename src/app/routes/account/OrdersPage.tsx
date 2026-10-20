import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { orderQueries, OrderCard, orderState, type OrderListItem } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, ChipLink, EmptyState, ErrorNotice, Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { OrderActions } from './OrderActions';

const filters = {
  toutes: () => true,
  'en-cours': (order: OrderListItem) => ['onItsWay', 'preparing'].includes(orderState(order).kind),
  livrees: (order: OrderListItem) => orderState(order).kind === 'delivered',
  retours: (order: OrderListItem) => orderState(order).kind === 'refunded',
};
type Filter = keyof typeof filters;
const filterKeys = Object.keys(filters) as Filter[];
const tabLabel = {
  toutes: 'tabAll',
  'en-cours': 'tabCurrent',
  livrees: 'tabDelivered',
  retours: 'tabReturns',
} as const;

/** "Mes commandes": filter tabs in the URL, then one card per order with what can be done. */
export function OrdersPage() {
  const t = useTranslations('orders');
  const tPages = useTranslations('accountPages');
  const locale = useLocale();
  const session = useSession();
  const [params] = useSearchParams();
  const filter = filterKeys.find((key) => key === params.get('filtre')) ?? 'toutes';
  const orders = useQuery({
    ...orderQueries.mine(session?.userId ?? ''),
    enabled: session !== null,
  });
  const shown = orders.data?.filter(filters[filter]) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={tPages('ordersMetaTitle')} />
      <h1 className="text-title">{tPages('orders')}</h1>
      {orders.data && (
        <nav aria-label={t('tabsLabel')}>
          <ul className="flex flex-wrap gap-2">
            {filterKeys.map((key) => (
              <li key={key}>
                <ChipLink
                  to={key === 'toutes' ? '.' : `?filtre=${key}`}
                  replace
                  current={filter === key}
                  size="sm"
                >
                  {t(tabLabel[key], { count: orders.data.filter(filters[key]).length })}
                </ChipLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {orders.isError ? (
        <ErrorNotice
          error={orders.error}
          onRetry={() => {
            void orders.refetch();
          }}
        />
      ) : orders.isPending ? (
        <Skeleton className="h-64" />
      ) : shown.length === 0 ? (
        <EmptyState
          title={orders.data.length === 0 ? t('emptyTitle') : t('emptyFiltered')}
          body={orders.data.length === 0 ? t('emptyBody') : undefined}
          action={
            <Link to={paths.home(locale)} className={buttonVariants()}>
              {tPages('shop')}
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-5">
          {shown.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} actions={<OrderActions order={order} />} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
