import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { Heart } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import { useProductFilters } from '../hooks/useProductFilters';

const tints = [
  'bg-tint-peche',
  'bg-tint-ciel',
  'bg-tint-menthe',
  'bg-tint-soleil',
  'bg-tint-coeur',
];

const hearts = ['text-peche', 'text-ciel', 'text-menthe', 'text-soleil', 'text-coeur'];

/**
 * A strip of round category bubbles under the search: a bubble filters the home grid, pressing it
 * again clears the filter. Scrolls sideways on phones.
 */
export function CategoryBubbles() {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const { selection, select } = useProductFilters();

  return (
    <nav aria-label={t('categoriesLabel')} className="-mx-4 sm:-mx-8">
      <ul className="flex snap-x [scrollbar-width:none] gap-3 overflow-x-auto px-4 pt-1 pb-3 sm:gap-4 sm:px-8 lg:justify-between">
        {categories.map((category, index) => {
          const selected = selection.categorie === category.categoryId;
          return (
            <li key={category.categoryId} className="shrink-0 snap-start">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  select({ categorie: selected ? null : category.categoryId });
                }}
                className="group flex w-[4.75rem] cursor-pointer flex-col items-center gap-2 text-small font-extrabold sm:w-[5.5rem]"
              >
                <span
                  className={cn(
                    'grid aspect-square w-full place-items-center rounded-full shadow-[0_6px_14px_-8px_rgb(35_26_85/0.35)] ring-4 ring-white transition-transform duration-300 ease-bounce group-hover:scale-105 group-hover:-rotate-3',
                    'group-aria-pressed:ring-encre',
                    tints[index % tints.length],
                  )}
                >
                  <Heart className={cn('text-[1.75rem]', hearts[index % hearts.length])} />
                </span>
                <span className="w-full truncate text-center">{category.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
