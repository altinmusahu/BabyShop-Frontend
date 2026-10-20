import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatLongDate } from '@/shared/lib/dates';
import { tintClass } from '@/shared/lib/tint';
import { Heart, ProgressBar } from '@/shared/ui';
import type { GiftList } from '../api/birthList';

/** "La liste de Sara & Luca", the due date, the parents' word, and how much is already offered. */
export function ListHero({ list }: { list: GiftList }) {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const ratio = list.totalCount > 0 ? list.offeredCount / list.totalCount : 0;

  return (
    <header
      className={cn(
        'grid gap-8 rounded-card p-6 sm:p-10 md:grid-cols-[1.5fr_1fr] md:items-center',
        tintClass[list.theme],
      )}
    >
      <div className="flex flex-col gap-3">
        <Heart className="text-[3.5rem]" />
        <h1 className="text-title sm:text-hero">{list.title}</h1>
        {list.eventDate && (
          <p className="font-extrabold">
            {t('dueOn', { date: formatLongDate(list.eventDate, locale) })}
          </p>
        )}
        {list.message && <p className="max-w-[36em] text-encre/80">« {list.message} »</p>}
      </div>
      <div className="flex flex-col gap-3 rounded-card bg-white p-6">
        <p className="font-display text-title font-semibold tabular-nums">
          {list.offeredCount} / {list.totalCount}
        </p>
        <p className="font-bold">{t('offeredLabel')}</p>
        <ProgressBar
          ratio={ratio}
          label={t('progressLabel', { offered: list.offeredCount, total: list.totalCount })}
          className="bg-tint-menthe"
        />
        <p className="text-small text-encre/70">{t('deliveryNote')}</p>
      </div>
    </header>
  );
}
