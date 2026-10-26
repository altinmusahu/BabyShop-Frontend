import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { Chip } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import { useProductFilters } from '../hooks/useProductFilters';

/** "Tout · Vêtements · Sommeil …" above the home grid. */
export function CategoryChips() {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const { selection, select } = useProductFilters();

  return (
    <div role="group" aria-label={t('filterByCategory')} className="flex flex-wrap gap-2">
      <Chip
        selected={!selection.categorie}
        onClick={() => {
          select({ categorie: null });
        }}
      >
        {t('all')}
      </Chip>
      {categories.map((category) => (
        <Chip
          key={category.categoryId}
          selected={selection.categorie === category.categoryId}
          onClick={() => {
            select({ categorie: category.categoryId });
          }}
        >
          {category.name}
        </Chip>
      ))}
    </div>
  );
}
