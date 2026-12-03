import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Chip } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import { useProductFilters } from '../hooks/useProductFilters';

type AgeChipsProps = {
  /** "Mon bébé a :" */
  label: string;
  /** Shortcuts shown on the right on wide screens ("Moins de CHF 20", "Idées cadeaux"). */
  aside?: ReactNode;
};

/** "Mon bébé a : Tout · 0–3 mois · 3–6 mois …": filters the home grid by age. */
export function AgeChips({ label, aside }: AgeChipsProps) {
  const t = useTranslations('catalog');
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());
  const { selection, select } = useProductFilters();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="group"
        aria-label={label}
        className="-mx-4 flex min-w-0 [scrollbar-width:none] items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
      >
        <span aria-hidden="true" className="shrink-0 text-small font-extrabold max-sm:hidden">
          {label}
        </span>
        <Chip
          selected={!selection.age}
          className="min-h-9 shrink-0 px-3.5 text-small"
          onClick={() => {
            select({ age: null });
          }}
        >
          {t('all')}
        </Chip>
        {ageRanges.map((range) => (
          <Chip
            key={range.id}
            selected={selection.age === range.code}
            className="min-h-9 shrink-0 px-3.5 text-small whitespace-nowrap"
            onClick={() => {
              select({ age: selection.age === range.code ? null : range.code });
            }}
          >
            {range.label ?? range.code}
          </Chip>
        ))}
      </div>
      {aside}
    </div>
  );
}
