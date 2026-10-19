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

/** Round category bubbles under the age cards; a bubble filters the home grid. */
export function CategoryBubbles() {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const { selection, select } = useProductFilters();

  return (
    <nav aria-label={t('categoriesLabel')} className="pb-6">
      <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-6">
        {categories.map((category, index) => (
          <li key={category.categoryId}>
            <button
              type="button"
              aria-pressed={selection.categorie === category.slug}
              onClick={() => {
                select({ categorie: category.slug });
              }}
              className="group flex w-full cursor-pointer flex-col items-center gap-3 font-display text-body font-medium"
            >
              <span
                className={cn(
                  'grid aspect-square w-full max-w-36 place-items-center rounded-full transition-transform duration-300 ease-bounce group-hover:scale-105 group-hover:-rotate-3',
                  'group-aria-pressed:ring-3 group-aria-pressed:ring-encre',
                  tints[index % tints.length],
                )}
              >
                {category.imageUrl ? (
                  <img src={category.imageUrl} alt="" className="size-2/3 sticker" />
                ) : (
                  <Heart className="text-[2.5rem]" />
                )}
              </span>
              {category.name}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
