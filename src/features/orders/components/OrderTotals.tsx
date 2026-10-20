import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatChf } from '@/shared/lib/money';
import type { Order } from '../api/schemas';

/** Subtotal, delivery, code, gift wrap and the total paid, as the order recorded them. */
export function OrderTotals({ order, className }: { order: Order; className?: string }) {
  const t = useTranslations('orders');
  const method = order.shippingMethodName?.replace(/^La Poste /, '') ?? '';

  return (
    <dl className={cn('flex flex-col gap-2.5', className)}>
      <Row label={t('subtotal')} value={formatChf(order.subtotal)} />
      <Row
        label={t('shippingWith', { method })}
        value={order.shippingTotal === 0 ? t('free') : formatChf(order.shippingTotal)}
        valueClass={order.shippingTotal === 0 ? 'text-sapin' : undefined}
      />
      {order.giftWrapTotal ? (
        <Row label={t('giftWrap')} value={formatChf(order.giftWrapTotal)} />
      ) : null}
      {order.discountTotal > 0 && (
        <Row
          label={order.discountCode ? t('code', { code: order.discountCode }) : t('discount')}
          value={`−${formatChf(order.discountTotal)}`}
          className="text-coeur"
        />
      )}
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <dt className="font-display text-heading font-semibold">{t('totalPaid')}</dt>
        <dd className="font-display text-heading font-semibold tabular-nums">
          {formatChf(order.grandTotal)}
        </dd>
      </div>
    </dl>
  );
}

type RowProps = {
  label: string;
  value: string;
  className?: string;
  valueClass?: string | undefined;
};

function Row({ label, value, className, valueClass }: RowProps) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <dt className="font-bold">{label}</dt>
      <dd className={cn('font-bold tabular-nums', valueClass)}>{value}</dd>
    </div>
  );
}
