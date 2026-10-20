import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { Button, FilterIcon, Sheet, SheetContent, SheetTrigger } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { Facets } from '@/features/catalog/api/schemas';
import {
  activeFilterCount,
  emptyFilters,
  toCatalogQuery,
  type CatalogFilters,
} from '@/features/catalog/lib/catalogFilters';
import { FilterPanel } from './FilterPanel';

type MobileFilterSheetProps = {
  filters: CatalogFilters;
  facets: Facets | undefined;
  scope: { category?: string; q?: string };
  onApply: (filters: CatalogFilters) => void;
};

/**
 * Phones: "Filtrer (3)" opens the filters from the bottom. Choices are a draft until "Voir 14
 * articles", which shows how many products the draft would give.
 */
export function MobileFilterSheet({ filters, facets, scope, onApply }: MobileFilterSheetProps) {
  const t = useTranslations('catalog');
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(filters);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-encre px-5 font-bold text-white">
        <FilterIcon className="size-5" />
        {count > 0 ? t('filterWithCount', { count }) : t('filter')}
      </SheetTrigger>
      {open && (
        <DraftFilters
          initial={filters}
          facets={facets}
          scope={scope}
          onApply={(draft) => {
            setOpen(false);
            onApply(draft);
          }}
        />
      )}
    </Sheet>
  );
}

type DraftFiltersProps = Omit<MobileFilterSheetProps, 'filters'> & { initial: CatalogFilters };

/** Mounted each time the sheet opens, so the draft starts from the filters in the URL. */
function DraftFilters({ initial, facets, scope, onApply }: DraftFiltersProps) {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const [draft, setDraft] = useState({ ...initial, page: 1 });
  const preview = useQuery(catalogQueries.listing(toCatalogQuery(locale, scope, draft)));
  const total = preview.data?.totalCount;

  return (
    <SheetContent
      side="bottom"
      title={t('filter')}
      footer={
        <Button
          size="lg"
          className="w-full"
          loading={preview.isFetching && total === undefined}
          onClick={() => {
            onApply(draft);
          }}
        >
          {total === undefined ? t('showResults') : t('showCount', { count: total })}
        </Button>
      }
    >
      <div className="flex flex-col gap-6 pb-2">
        <button
          type="button"
          onClick={() => {
            setDraft({ ...emptyFilters, subcategory: draft.subcategory, sort: draft.sort });
          }}
          className="link self-end text-ui"
        >
          {t('clearAll')}
        </button>
        <FilterPanel
          idPrefix="sheet"
          filters={draft}
          facets={facets}
          onChange={(next) => {
            setDraft({ ...draft, ...next, page: 1 });
          }}
        />
      </div>
    </SheetContent>
  );
}
