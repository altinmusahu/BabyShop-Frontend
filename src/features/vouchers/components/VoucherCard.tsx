import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatDate } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { Badge } from '@/shared/ui';

export type VoucherStatus = 'Active' | 'Depleted' | 'Expired' | 'Cancelled';

type VoucherCardProps = {
  code: string;
  balance: number;
  initialAmount: number;
  status: VoucherStatus;
  /** ISO 8601 UTC, or null when the voucher never expires. */
  expiresAt: string | null;
  className?: string;
};

/** A bon (money, not a discount): balance large in Fredoka, initial amount, expiry and status. */
export function VoucherCard({
  code,
  balance,
  initialAmount,
  status,
  expiresAt,
  className,
}: VoucherCardProps) {
  const t = useTranslations('vouchers');
  const locale = useLocale();
  const active = status === 'Active';

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-card p-5 sm:p-6',
        active ? 'bg-tint-soleil' : 'bg-white ring-2 ring-line ring-inset',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-extrabold tracking-[0.08em] break-all">{code}</p>
        <Badge tone={active ? 'neutral' : 'outline'}>{t(`status.${status}`)}</Badge>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-display text-title leading-none font-semibold tabular-nums">
          {formatChf(balance)}
        </p>
        <p className="text-ui font-bold">
          {t('balance', { balance: formatChf(balance), initial: formatChf(initialAmount) })}
        </p>
      </div>
      <p className="text-small">
        {expiresAt ? t('expires', { date: formatDate(expiresAt, locale) }) : t('noExpiry')}
      </p>
    </article>
  );
}
