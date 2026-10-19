import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatChf } from '@/shared/lib/money';
import { freeShippingProgress } from '../lib/freeShipping';

type FreeShippingProgressProps = {
  subtotal: number;
  threshold: number;
  className?: string;
};

/** "Plus que CHF 12.00 pour la livraison offerte" with a Soleil bar. */
export function FreeShippingProgress({
  subtotal,
  threshold,
  className,
}: FreeShippingProgressProps) {
  const t = useTranslations('cart');
  const { remaining, ratio } = freeShippingProgress(subtotal, threshold);
  const label =
    remaining > 0
      ? t('freeShippingRemaining', { amount: formatChf(remaining) })
      : t('freeShippingReached');

  return (
    <div className={cn('flex flex-col gap-2 rounded-card bg-tint-soleil px-4 py-3.5', className)}>
      <p className="text-ui font-extrabold">{label}</p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        className="h-2.5 overflow-hidden rounded-full bg-white"
      >
        <div
          className="h-full rounded-full bg-soleil transition-[width] duration-500"
          style={{ width: `${String(ratio * 100)}%` }}
        />
      </div>
    </div>
  );
}
