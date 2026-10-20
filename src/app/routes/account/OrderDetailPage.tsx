import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { isPaymentMethod } from '@/features/checkout';
import { DeliveryPanel, InvoiceButton, orderQueries, OrderItemsCard } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { joinStreet } from '@/shared/lib/address';
import { formatDate, formatTime } from '@/shared/lib/dates';
import { formatOrderNumber } from '@/shared/lib/orders';
import { Breadcrumbs, buttonVariants, Card, CardTitle, EmptyState, Skeleton } from '@/shared/ui';
import { PageMeta } from '../PageMeta';

/** One order: delivery and parcel, articles and totals, address, and the return window. */
export function OrderDetailPage() {
  const t = useTranslations('orders');
  const tPages = useTranslations('accountPages');
  const locale = useLocale();
  const { orderNumber = '' } = useParams();
  const order = useQuery(orderQueries.byNumber(orderNumber, locale));
  const [now] = useState(() => Date.now());

  if (order.isError) return <EmptyState title={t('notFoundTitle')} body={t('notFoundBody')} />;
  if (order.isPending) return <Skeleton className="h-[32rem]" />;
  const data = order.data;
  const number = formatOrderNumber(data.orderNumber);
  const returnable = data.returnableUntil
    ? Date.parse(data.returnableUntil) >= now
    : data.fulfillmentStatus !== 'Returned';
  const paidWith = data.paymentMethod ?? null;
  const method = isPaymentMethod(paidWith) ? t(`paymentMethods.${paidWith}`) : '';

  return (
    <div className="flex flex-col gap-6">
      <PageMeta title={`${number} · ${tPages('orders')}`} />
      <Breadcrumbs
        items={[
          { label: tPages('eyebrowShort'), href: paths.account(locale) },
          { label: tPages('orders'), href: paths.orders(locale) },
          { label: number },
        ]}
      />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-title">{tPages('orderTitle', { number })}</h1>
          {data.placedAt && (
            <p className="mt-1 text-encre/80">
              {t('placedOn', {
                date: formatDate(data.placedAt, locale),
                time: formatTime(data.placedAt, locale),
              })}
              {method && ` · ${t('paidWith', { method })}`}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <InvoiceButton orderId={data.id} orderNumber={data.orderNumber} />
          <Link
            to={paths.contact(locale, number)}
            className={buttonVariants({ variant: 'ghost', className: 'min-h-11' })}
          >
            {t('question')}
          </Link>
        </div>
      </div>
      <DeliveryPanel order={data} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <OrderItemsCard order={data} />
        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>{t('deliveryAddress')}</CardTitle>
            <address className="mt-3 text-encre/80 not-italic">
              {data.shippingAddress.firstName} {data.shippingAddress.lastName}
              <br />
              {joinStreet(data.shippingAddress.street, data.shippingAddress.houseNumber)}
              <br />
              {data.shippingAddress.postalCode} {data.shippingAddress.city}
            </address>
          </Card>
          <Card>
            <CardTitle>{t('returnTitle')}</CardTitle>
            <p className="mt-3 text-encre/80">
              {!returnable
                ? t('returnClosed')
                : data.returnableUntil
                  ? t('returnUntil', { date: formatDate(data.returnableUntil, locale) })
                  : t('returnAfterDelivery')}
            </p>
            {returnable && (
              <Link
                to={paths.newReturn(locale, orderNumber)}
                aria-disabled={data.fulfillmentStatus !== 'Delivered' || undefined}
                className={buttonVariants({
                  variant: 'ghost',
                  className:
                    'mt-4 min-h-11 aria-disabled:pointer-events-none aria-disabled:opacity-50',
                })}
              >
                {t('returnItem')}
              </Link>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
