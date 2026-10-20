import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { ItemThumb, Price, StatusPill } from '@/shared/ui';
import type { GiftItem } from '../api/birthList';

/** One wish: picture, name, variant, how many are wanted and left, and the gift button. */
export function GiftItemRow({ item, action }: { item: GiftItem; action: ReactNode }) {
  const t = useTranslations('birthList');
  const left = Math.max(0, item.quantityWanted - item.quantityPurchased);
  const offered = left === 0;

  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-4 rounded-card bg-white p-4 ring-2 ring-line ring-inset sm:flex-nowrap sm:p-5',
        offered && 'opacity-60',
      )}
    >
      <ItemThumb src={item.imageUrl} seed={item.productId} size="lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="text-heading font-medium">{item.productName}</h3>
        {(item.variantName ?? item.note) && (
          <p className="text-ui text-encre/70">
            {[item.variantName, item.note].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className={cn('text-ui font-extrabold', offered ? 'text-sapin' : 'text-deep')}>
          {offered ? t('offered') : t('wanted', { wanted: item.quantityWanted, left })}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Price amount={item.price} className="text-body" />
        {offered ? <StatusPill tone="menthe">{t('alreadyOffered')}</StatusPill> : action}
      </div>
    </li>
  );
}
