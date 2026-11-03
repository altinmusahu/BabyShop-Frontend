import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { Chip } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { CatalogFilters } from '@/features/catalog/lib/catalogFilters';
import { FilterSection } from './FilterSection';

type CategoryFilterProps = {
  value: string | null;
  onChange: (next: Partial<CatalogFilters>) => void;
};

/** "Tout · Vêtements · Sommeil …": one category at a time, first in the filter panel. */
export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));

  if (categories.length === 0) return null;

  const options = [
    { id: null, name: t('all') },
    ...categories.map((category) => ({ id: category.categoryId, name: category.name })),
  ];

  return (
    <FilterSection legend={t('categoriesLabel')}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option.id ?? 'all'}
            selected={value === option.id}
            onClick={() => {
              onChange({ category: option.id, subcategory: null });
            }}
            className="min-h-10 px-3.5 text-small"
          >
            {option.name}
          </Chip>
        ))}
      </div>
    </FilterSection>
  );
}
