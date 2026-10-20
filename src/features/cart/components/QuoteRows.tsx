import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatChf } from '@/shared/lib/money';
import type { Quote } from '../api/schemas';

type QuoteRowsProps = {
  quote: Quote;
  /** How the delivery row is named: the default method on the cart, the chosen one later. */
  shippingLabel?: string;
  /** Show the method's name next to "Offerte" ("Offerte · Priority"). */
  withMethod?: boolean;
  className?: string;
};

/** Subtotal, delivery, code, gift wrap, total and VAT, exactly as the API computed them. */
export function QuoteRows({ quote, shippingLabel, withMethod = false, className }: QuoteRowsProps) {
  const t = useTranslations('cart');
  const locale = useLocale();
  const percent = new Intl.NumberFormat(`${locale}-CH`, { maximumFractionDigits: 1 });
  const method = quote.shipping.name.replace(/^La Poste /, '');
  const free = quote.shipping.price === 0;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <dl className="flex flex-col gap-2.5 text-body">
        <Row label={t('subtotal')} value={formatChf(quote.subtotal)} />
        <Row
          label={shippingLabel ?? t('shipping')}
          value={
            free
              ? withMethod
                ? t('freeWithMethod', { method })
                : t('free')
              : formatChf(quote.shipping.price)
          }
          tone={free ? 'sapin' : undefined}
        />
        {quote.giftWrap.selected && (
          <Row label={t('giftWrapRow')} value={formatChf(quote.giftWrap.price)} />
        )}
        {quote.discount && (
          <Row
            label={quote.discount.label}
            value={`−${formatChf(quote.discount.amount)}`}
            tone="coeur"
          />
        )}
      </dl>
      <p className="flex items-baseline justify-between gap-4 border-t-2 border-dashed border-line pt-4">
        <span className="font-display text-heading font-semibold">{t('total')}</span>
        <span className="font-display text-heading font-semibold tabular-nums">
          {formatChf(quote.total)}
        </span>
      </p>
      <p className="text-small text-encre/70">
        {t('vatIncluded', {
          rate: percent.format(quote.vatRate),
          amount: formatChf(quote.vatAmount),
        })}
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'sapin' | 'coeur' | undefined;
}) {
  return (
    <div
      className={cn('flex items-baseline justify-between gap-4', tone === 'coeur' && 'text-coeur')}
    >
      <dt className="font-bold">{label}</dt>
      <dd className={cn('font-bold tabular-nums', tone === 'sapin' && 'text-sapin')}>{value}</dd>
    </div>
  );
}
