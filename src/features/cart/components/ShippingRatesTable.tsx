import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { DataTable, Skeleton } from '@/shared/ui';
import { useFreeShippingThreshold, useShippingMethods } from '../hooks/useCart';

/** Delivery methods with their delay and price below and above the free-delivery amount. */
export function ShippingRatesTable() {
  const t = useTranslations('delivery');
  const { data: methods } = useShippingMethods();
  const threshold = useFreeShippingThreshold();
  if (!methods) return <Skeleton className="h-72" />;
  const amount = threshold === null ? '' : formatChf(threshold).replace('.00', '');

  return (
    <DataTable
      caption={t('tableCaption')}
      columns={[
        t('columnMethod'),
        t('columnDelay'),
        t('columnBelow', { amount }),
        t('columnFrom', { amount }),
      ]}
      rows={methods.map((method) => ({
        id: method.id,
        cells: [
          method.name,
          method.minDeliveryDays === method.maxDeliveryDays
            ? t('days', { count: method.minDeliveryDays })
            : t('daysRange', { min: method.minDeliveryDays, max: method.maxDeliveryDays }),
          formatChf(method.price),
          method.freeShippingThreshold === null ? (
            formatChf(method.price)
          ) : (
            <span className="text-sapin">{t('free')}</span>
          ),
        ],
      }))}
    />
  );
}
