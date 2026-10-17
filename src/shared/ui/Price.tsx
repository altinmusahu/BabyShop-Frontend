import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatChf } from '@/shared/lib/money';

type PriceProps = {
  /** CHF, VAT included, as the API returns it. */
  amount: number;
  /** The usual price when the item is on offer. */
  compareAtAmount?: number | null | undefined;
  className?: string;
};

/** Nunito 800, tabular numbers. On offer: old price struck in Encre 60%, new price in Cœur. */
export function Price({ amount, compareAtAmount, className }: PriceProps) {
  const t = useTranslations('price');
  const onOffer = compareAtAmount != null && compareAtAmount > amount;

  if (!onOffer) {
    return (
      <span className={cn('font-extrabold whitespace-nowrap tabular-nums', className)}>
        {formatChf(amount)}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex flex-wrap items-baseline gap-x-2 font-extrabold tabular-nums',
        className,
      )}
    >
      <span className="whitespace-nowrap text-coeur">
        <span className="sr-only">{t('now')} </span>
        {formatChf(amount)}
      </span>
      <s className="text-[0.85em] whitespace-nowrap text-encre/60">
        <span className="sr-only">{t('before')} </span>
        {formatChf(compareAtAmount)}
      </s>
    </span>
  );
}
