import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { Button, ItemThumb, ProgressBar } from '@/shared/ui';
import type { GiftList } from '../api/birthList';
import { ContributeDialog } from './ContributeDialog';

type ContributionCardProps = {
  shareCode: string;
  contribution: NonNullable<GiftList['contribution']>;
};

/** "Participation libre": a big gift that guests offer together. */
export function ContributionCard({ shareCode, contribution }: ContributionCardProps) {
  const t = useTranslations('birthList');
  const [open, setOpen] = useState(false);
  const ratio = contribution.goal > 0 ? contribution.raised / contribution.goal : 0;

  return (
    <section
      aria-labelledby="contribution-title"
      className="flex flex-wrap items-center gap-5 rounded-card bg-tint-soleil p-5 sm:flex-nowrap sm:p-7"
    >
      <ItemThumb
        src={contribution.imageUrl}
        seed={contribution.productName}
        size="lg"
        className="bg-white"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="eyebrow">{t('freeContribution')}</p>
        <h2 id="contribution-title" className="text-heading font-medium">
          {contribution.productName}
        </h2>
        <ProgressBar ratio={ratio} tone="soleil" label={t('raisedLabel')} />
        <p className="font-extrabold">
          {t('raised', {
            raised: formatChf(contribution.raised),
            goal: formatChf(contribution.goal),
            count: contribution.count,
          })}
        </p>
      </div>
      <Button
        variant="secondary"
        onClick={() => {
          setOpen(true);
        }}
      >
        {t('contribute')}
      </Button>
      <ContributeDialog
        shareCode={shareCode}
        productName={contribution.productName}
        open={open}
        onOpenChange={setOpen}
      />
    </section>
  );
}
