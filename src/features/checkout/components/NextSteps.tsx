import { useLocale, useTranslations } from 'use-intl';
import type { Order } from '@/features/orders';
import { addressLine } from '@/shared/lib/address';
import { formatTime, formatWeekdayDate } from '@/shared/lib/dates';
import { Card, CardTitle, Timeline } from '@/shared/ui';
import { isPaymentMethod } from '../lib/checkoutDraft';

/** "Et maintenant ?": what happens between the payment and the doorbell. */
export function NextSteps({ order }: { order: Order }) {
  const t = useTranslations('confirmation');
  const tOrders = useTranslations('orders');
  const locale = useLocale();
  const paidWith = order.paymentMethod ?? null;
  const method = isPaymentMethod(paidWith) ? tOrders(`paymentMethods.${paidWith}`) : '';

  return (
    <Card>
      <CardTitle>{t('nextTitle')}</CardTitle>
      <Timeline
        className="mt-5"
        steps={[
          {
            id: 'received',
            title: t('stepReceived'),
            detail: t('stepReceivedDetail', {
              time: order.placedAt ? formatTime(order.placedAt, locale) : '',
              method,
            }),
            state: 'done',
          },
          {
            id: 'prepared',
            title: t('stepPrepared'),
            detail: t('stepPreparedDetail'),
            state: 'current',
          },
          {
            id: 'handedOver',
            title: t('stepHandedOver'),
            detail: t('stepHandedOverDetail'),
            state: 'todo',
          },
          {
            id: 'delivered',
            title: t('stepDelivered'),
            detail: order.estimatedDelivery
              ? t('stepDeliveredDetail', {
                  date: formatWeekdayDate(order.estimatedDelivery.date, locale),
                  address: addressLine(order.shippingAddress),
                })
              : addressLine(order.shippingAddress),
            state: 'todo',
          },
        ]}
      />
    </Card>
  );
}
