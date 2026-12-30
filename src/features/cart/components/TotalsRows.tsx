import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatChf } from '@/shared/lib/money';
import { shortMethodName, type CartTotals } from '../lib/cartTotals';

/** Subtotal, delivery ("Offerte · Priority", or chosen later) and total. */
export function TotalsRows({ totals }: { totals: CartTotals }) {
  const t = useTranslations('cart');
  const { subtotal, shipping, total } = totals;
  const free = shipping?.price === 0;

  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2.5 text-body">
        <Row label={t('subtotal')} value={formatChf(subtotal)} />
        <Row
          label={t('shipping')}
          value={
            !shipping
              ? t('shippingLater')
              : free
                ? t('freeWithMethod', { method: shortMethodName(shipping.name) })
                : formatChf(shipping.price)
          }
          highlight={free}
        />
      </dl>
      <p className="flex items-baseline justify-between gap-4 border-t-2 border-dashed border-line pt-4">
        <span className="font-display text-heading font-semibold">{t('total')}</span>
        <span className="font-display text-heading font-semibold tabular-nums">
          {formatChf(total)}
        </span>
      </p>
    </div>
  );
}

type RowProps = { label: string; value: string; highlight?: boolean };

function Row({ label, value, highlight = false }: RowProps) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="font-bold">{label}</dt>
      <dd className={cn('text-right font-bold tabular-nums', highlight && 'text-sapin')}>
        {value}
      </dd>
    </div>
  );
}
