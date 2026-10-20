import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries, ProductGrid } from '@/features/catalog';
import { orderState } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { weeksUntil } from '@/shared/lib/dates';
import { cn } from '@/shared/lib/cn';
import { Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';
import { productSlots } from '../shared/productSlots';
import { AccountNav } from './AccountNav';
import { CurrentOrderCard } from './CurrentOrderCard';
import { ListProgressCard } from './ListProgressCard';
import { RecentOrders } from './RecentOrders';
import { useAccountSummary } from './useAccountSummary';

/** "Bonjour Sara": the order on its way, the list, counts, last orders and first-week ideas. */
export function DashboardPage() {
  const t = useTranslations('accountPages');
  const locale = useLocale();
  const summary = useAccountSummary();
  const ideas = useQuery(
    catalogQueries.listing({ locale, ages: ['0-3'], inStock: true, pageSize: 3 }),
  );
  const current = summary.orders?.find((order) =>
    ['onItsWay', 'preparing'].includes(orderState(order).kind),
  );
  if (!summary.user) return <Skeleton className="h-96" />;

  const stats = [
    {
      href: paths.favorites(locale),
      value: summary.favoriteCount,
      label: t('statFavorites'),
      tint: 'bg-tint-coeur',
    },
    {
      href: paths.addresses(locale),
      value: summary.addresses?.length ?? 0,
      label: t('statAddresses'),
      tint: 'bg-tint-ciel',
    },
    {
      href: paths.orders(locale),
      value: summary.orders?.length ?? 0,
      label: t('statOrders'),
      tint: 'bg-tint-peche',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('dashboardMetaTitle')} />
      <PageHeading
        eyebrow={t('eyebrow')}
        title={t('hello', { name: summary.user.firstName })}
        lead={
          summary.dueDate ? t('weeksLeft', { weeks: weeksUntil(summary.dueDate) }) : t('welcome')
        }
      />
      <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
        {current ? (
          <CurrentOrderCard order={current} />
        ) : (
          <section className="rounded-card bg-tint-soleil p-6 sm:p-7">
            <h2 className="text-heading font-medium">{t('noCurrentOrder')}</h2>
            <Link to={paths.home(locale)} className="mt-3 inline-block link">
              {t('shop')}
            </Link>
          </section>
        )}
        <ListProgressCard list={summary.list} percent={summary.listPercent} />
      </div>
      <ul className="grid grid-cols-3 gap-3 sm:gap-5">
        {stats.map((stat) => (
          <li key={stat.href}>
            <Link
              to={stat.href}
              className={cn(
                'flex h-full flex-col gap-1 rounded-card p-4 hover:-translate-y-0.5 sm:p-6',
                stat.tint,
              )}
            >
              <span className="font-display text-title font-semibold tabular-nums">
                {stat.value}
              </span>
              <span className="text-small font-extrabold sm:text-ui">{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="lg:hidden">
        <AccountNav variant="list" />
      </div>
      {summary.orders && summary.orders.length > 0 && <RecentOrders orders={summary.orders} />}
      {ideas.data && ideas.data.items.length > 0 && (
        <section aria-labelledby="ideas-title" className="flex flex-col gap-5 pt-4">
          <h2 id="ideas-title" className="text-heading font-medium sm:text-[1.75rem]">
            {t('firstWeeks')}
          </h2>
          <ProductGrid products={ideas.data.items} columnCount={3} {...productSlots} />
        </section>
      )}
    </div>
  );
}
