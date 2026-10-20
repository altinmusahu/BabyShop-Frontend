import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { orderQueries } from '@/features/orders';
import { ReturnCreated, ReturnForm, type CreatedReturn } from '@/features/returns';
import { paths } from '@/shared/i18n/paths';
import { formatDate } from '@/shared/lib/dates';
import { formatOrderNumber } from '@/shared/lib/orders';
import { buttonVariants, EmptyState, Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';

/** "Retourner un article": choose, decide, send; then the QR code. */
export function NewReturnPage() {
  const t = useTranslations('returns');
  const tOrders = useTranslations('orders');
  const locale = useLocale();
  const { orderNumber = '' } = useParams();
  const session = useSession();
  const order = useQuery(orderQueries.byNumber(orderNumber, locale));
  const [created, setCreated] = useState<CreatedReturn | null>(null);

  if (order.isError)
    return <EmptyState title={tOrders('notFoundTitle')} body={tOrders('notFoundBody')} />;
  if (order.isPending || !session) return <Skeleton className="h-[32rem]" />;
  const data = order.data;

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={t('metaTitle')} />
      <PageHeading
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead', {
          order: formatOrderNumber(data.orderNumber),
          date: data.placedAt ? formatDate(data.placedAt, locale) : '',
          until: data.returnableUntil ? formatDate(data.returnableUntil, locale) : '—',
        })}
      />
      {created ? (
        <ReturnCreated
          created={created}
          actions={
            <>
              <Link to={paths.returns(locale)} className={buttonVariants()}>
                {t('listTitle')}
              </Link>
              <Link
                to={paths.order(locale, orderNumber)}
                className={buttonVariants({ variant: 'ghost', className: 'bg-white ring-0' })}
              >
                {t('backToOrder')}
              </Link>
            </>
          }
        />
      ) : (
        <ReturnForm userId={session.userId} order={data} onCreated={setCreated} />
      )}
    </div>
  );
}
