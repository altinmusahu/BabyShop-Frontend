import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { tintClass } from '@/shared/lib/tint';
import { ChipLink } from '@/shared/ui';
import type { CategoryDetails } from '../api/schemas';
import { useCatalogFilters } from '../hooks/useCatalogFilters';

/** Tinted head of a category page: title, description, and the sub-categories as chips. */
export function CategoryHero({ category }: { category: CategoryDetails }) {
  const t = useTranslations('catalog');
  const { filters, hrefForSubcategory } = useCatalogFilters();

  return (
    <header className={cn('rounded-card px-6 py-8 sm:px-10 sm:py-10', tintClass[category.tint])}>
      <h1 className="text-title">{category.name}</h1>
      {category.description && <p className="mt-3 max-w-[38em]">{category.description}</p>}
      {category.subcategories.length > 0 && (
        <nav aria-label={t('subcategoriesLabel')} className="mt-6 -mb-1 overflow-x-auto pb-1">
          <ul className="flex w-max gap-2">
            <li>
              <ChipLink
                to={hrefForSubcategory(null)}
                preventScrollReset
                current={filters.subcategory === null}
                size="sm"
              >
                {t('all')}
              </ChipLink>
            </li>
            {category.subcategories.map((subcategory) => (
              <li key={subcategory.slug}>
                <ChipLink
                  to={hrefForSubcategory(subcategory.slug)}
                  preventScrollReset
                  current={filters.subcategory === subcategory.slug}
                  size="sm"
                >
                  {subcategory.name}
                </ChipLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
