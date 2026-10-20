import { useId, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';
import { ChipLink, EmptyState, Select } from '@/shared/ui';
import type { GiftItem, GiftList as List } from '../api/birthList';
import { budgets, filterGifts, readBudget, readTab, tabCounts, tabs } from '../lib/giftFilters';
import { ContributionCard } from './ContributionCard';
import { GiftItemRow } from './GiftItemRow';

type GiftListProps = {
  list: List;
  /** "Offrir ce cadeau" (adds to the cart with the list item), supplied by the page. */
  renderOffer: (item: GiftItem) => ReactNode;
};

/** Tabs and budget in the URL, the free contribution, then the wishes. */
export function GiftList({ list, renderOffer }: GiftListProps) {
  const t = useTranslations('birthList');
  const budgetId = useId();
  const [params, setParams] = useSearchParams();
  const tab = readTab(params.get('onglet'));
  const budget = readBudget(params.get('budget'));
  const counts = tabCounts(list.items);
  const gifts = filterGifts(list.items, tab, budget);
  const hrefFor = (next: string) => {
    const copy = new URLSearchParams(params);
    copy.set('onglet', next);
    return `?${copy.toString()}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label={t('tabsLabel')}>
          <ul className="flex flex-wrap gap-2">
            {tabs.map((value) => (
              <li key={value}>
                <ChipLink
                  to={hrefFor(value)}
                  preventScrollReset
                  replace
                  current={tab === value}
                  size="sm"
                >
                  {t(`tabs.${value}`, { count: counts[value] })}
                </ChipLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <label htmlFor={budgetId} className="font-bold">
            {t('budget')}
          </label>
          <Select
            value={budget}
            onValueChange={(next) => {
              setParams(
                (current) => {
                  const copy = new URLSearchParams(current);
                  copy.set('budget', next);
                  return copy;
                },
                { replace: true, preventScrollReset: true },
              );
            }}
            options={budgets.map((value) => ({ value, label: t(`budgets.${value}`) }))}
            triggerProps={{ id: budgetId, className: 'min-h-11 w-auto min-w-44 text-ui font-bold' }}
          />
        </div>
      </div>
      {list.contribution && tab !== 'offerts' && (
        <ContributionCard shareCode={list.shareCode} contribution={list.contribution} />
      )}
      {gifts.length === 0 ? (
        <EmptyState title={t('emptyTab')} tint={list.theme} headingLevel="h3" />
      ) : (
        <ul className="flex flex-col gap-3">
          {gifts.map((item) => (
            <GiftItemRow key={item.id} item={item} action={renderOffer(item)} />
          ))}
        </ul>
      )}
    </div>
  );
}
