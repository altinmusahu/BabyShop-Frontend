import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { formatOrderNumber } from '@/shared/lib/orders';
import { Card, EmptyState, ErrorNotice, ItemThumb, Skeleton, StatusPill } from '@/shared/ui';
import { returnQueries } from '../api/returns';

/** The customer's returns with where each one stands; `empty` says how to start one. */
export function ReturnsList({ userId, empty }: { userId: string; empty: ReactNode }) {
  const t = useTranslations('returns');
  const locale = useLocale();
  const returns = useQuery(returnQueries.mine(userId));

  if (returns.isError) {
    return (
      <ErrorNotice
        error={returns.error}
        onRetry={() => {
          void returns.refetch();
        }}
      />
    );
  }
  if (returns.isPending) return <Skeleton className="h-40" />;
  if (returns.data.length === 0) {
    return (
      <EmptyState
        title={t('noneTitle')}
        body={t('noneBody')}
        action={empty}
        tint="ciel"
        illustration="/illustrations/gift-sky.svg"
      />
    );
  }

  return (
    <ul className="flex flex-col gap-5">
      {returns.data.map((record) => (
        <li key={record.id}>
          <Card padding="md" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-heading font-medium">
                  {t('returnNumber', { number: record.number })}
                </h2>
                <p className="text-ui font-bold text-encre/65">
                  {t('returnOf', {
                    order: formatOrderNumber(record.orderNumber),
                    date: formatDate(record.createdAt, locale),
                  })}
                </p>
              </div>
              <StatusPill
                tone={
                  record.status === 'Completed'
                    ? 'ciel'
                    : record.status === 'Rejected'
                      ? 'peche'
                      : 'soleil'
                }
              >
                {record.status === 'Completed' && record.refundedAt
                  ? t('refundedOn', { date: formatDate(record.refundedAt, locale) })
                  : t(`status.${record.status}`)}
              </StatusPill>
            </div>
            <ul className="flex flex-wrap gap-3">
              {record.items.map((item, index) => (
                <li
                  key={`${item.productName}-${String(index)}`}
                  className="flex items-center gap-3"
                >
                  <ItemThumb
                    src={item.imageUrl}
                    seed={item.productName}
                    size="sm"
                    count={item.quantity > 1 ? item.quantity : undefined}
                  />
                  <span className="font-bold">{item.productName}</span>
                </li>
              ))}
            </ul>
            <p className="font-bold">
              {t(`resolutionShort.${record.resolution}`)} ·{' '}
              <span className="tabular-nums">{formatChf(record.amount)}</span>
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
