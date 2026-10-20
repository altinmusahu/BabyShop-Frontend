import { useState } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { InvoiceButton, orderState, type OrderListItem } from '@/features/orders';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants } from '@/shared/ui';
import { ReorderButton } from './ReorderButton';

const ghost = buttonVariants({ variant: 'ghost', className: 'min-h-11' });
const primary = buttonVariants({ className: 'min-h-11' });

/** What can be done with an order, depending on where it stands. */
export function OrderActions({ order }: { order: OrderListItem }) {
  const t = useTranslations('orders');
  const locale = useLocale();
  const number = String(order.orderNumber);
  const state = orderState(order).kind;
  const [now] = useState(() => Date.now());
  const returnable = order.returnableUntil !== null && Date.parse(order.returnableUntil) >= now;

  if (state === 'onItsWay' || state === 'preparing') {
    return (
      <>
        <Link to={paths.trackResult(locale, number)} className={primary}>
          {t('track')}
        </Link>
        <Link to={paths.order(locale, number)} className={ghost}>
          {t('detail')}
        </Link>
      </>
    );
  }
  if (state === 'delivered') {
    return (
      <>
        {returnable && (
          <Link to={paths.newReturn(locale, number)} className={ghost}>
            {t('returnItem')}
          </Link>
        )}
        <InvoiceButton orderId={order.id} orderNumber={order.orderNumber} />
        {returnable ? (
          <ReorderButton orderNumber={number} />
        ) : (
          <Link to={paths.order(locale, number)} className={primary}>
            {t('review')}
          </Link>
        )}
      </>
    );
  }
  return (
    <Link to={paths.order(locale, number)} className={ghost}>
      {t('detail')}
    </Link>
  );
}
