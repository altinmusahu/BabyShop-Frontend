import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatLongDate, parseSwissDate } from '@/shared/lib/dates';
import { tintClass } from '@/shared/lib/tint';
import { Heart } from '@/shared/ui';
import type { Theme } from '@/features/birthList/api/birthList';
import { listSlug, listTitleNames } from '@/features/birthList/lib/listNames';

type ListPreviewProps = { parents: string[]; dueDate: string; message: string; theme: Theme };

/** "Aperçu pour vos invités": how the list's page will greet family and friends. */
export function ListPreview({ parents, dueDate, message, theme }: ListPreviewProps) {
  const t = useTranslations('birthList');
  const locale = useLocale();
  const date = parseSwissDate(dueDate);
  const names = listTitleNames(parents);

  return (
    <aside aria-label={t('previewLabel')} className="flex flex-col gap-4 lg:sticky lg:top-28">
      <p className="eyebrow text-encre/65">{t('previewLabel')}</p>
      <div className={cn('flex flex-col gap-3 rounded-card p-6 sm:p-8', tintClass[theme])}>
        <Heart className="text-[3rem]" />
        <p className="font-display text-title font-semibold">
          {names ? t('listOf', { names }) : t('yourList')}
        </p>
        {date && (
          <p className="font-extrabold">{t('dueOn', { date: formatLongDate(date, locale) })}</p>
        )}
        {message && <p className="text-encre/80">« {message} »</p>}
        <p className="self-start rounded-full bg-white px-4 py-2 text-small font-extrabold">
          shop.babyin.ch/liste/{listSlug(parents) || '…'}
        </p>
      </div>
    </aside>
  );
}
