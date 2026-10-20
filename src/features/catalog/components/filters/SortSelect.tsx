import { useId } from 'react';
import { useTranslations } from 'use-intl';
import { Select } from '@/shared/ui';
import { sorts, type Sort } from '@/features/catalog/lib/catalogFilters';

/** "Trier par : Les plus aimés". */
export function SortSelect({ value, onChange }: { value: Sort; onChange: (sort: Sort) => void }) {
  const t = useTranslations('catalog');
  const id = useId();

  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="text-ui font-bold whitespace-nowrap">
        {t('sortBy')}
      </label>
      <Select
        value={value}
        onValueChange={(next) => {
          const sort = sorts.find((candidate) => candidate === next);
          if (sort) onChange(sort);
        }}
        options={sorts.map((sort) => ({ value: sort, label: t(`sort.${sort}`) }))}
        triggerProps={{ id, className: 'min-h-11 w-auto min-w-48 text-ui font-bold' }}
      />
    </div>
  );
}
