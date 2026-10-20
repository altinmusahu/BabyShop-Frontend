import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import type { GiftList } from '@/features/birthList';
import { paths } from '@/shared/i18n/paths';
import { ArrowIcon, ProgressBar } from '@/shared/ui';

/** "Liste de naissance · 62 %": how much is offered, or an invitation to create one. */
export function ListProgressCard({
  list,
  percent,
}: {
  list: GiftList | null | undefined;
  percent: number | null;
}) {
  const t = useTranslations('accountPages');
  const locale = useLocale();

  return (
    <section
      aria-labelledby="list-progress"
      className="flex flex-col gap-3 rounded-card bg-tint-menthe p-6 sm:p-7"
    >
      <p className="eyebrow text-sapin">{t('birthListEyebrow')}</p>
      {list ? (
        <>
          <h2 id="list-progress" className="font-display text-title font-semibold tabular-nums">
            {percent ?? 0} %
          </h2>
          <p>{t('listOffered', { offered: list.offeredCount, total: list.totalCount })}</p>
          <ProgressBar ratio={(percent ?? 0) / 100} label={t('listProgress')} />
          <Link
            to={paths.sharedBirthList(locale, list.shareCode)}
            className="inline-flex link items-center gap-1.5 self-start"
          >
            {t('manageList')}
            <ArrowIcon className="size-4" />
          </Link>
        </>
      ) : (
        <>
          <h2 id="list-progress" className="text-heading font-medium">
            {t('noListTitle')}
          </h2>
          <p>{t('noListBody')}</p>
          <Link
            to={paths.createBirthList(locale)}
            className="inline-flex link items-center gap-1.5 self-start"
          >
            {t('createList')}
            <ArrowIcon className="size-4" />
          </Link>
        </>
      )}
    </section>
  );
}
