import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { CloseIcon } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { Facets } from '@/features/catalog/api/schemas';
import { activeFilterCount, type CatalogFilters } from '@/features/catalog/lib/catalogFilters';

type Pill = { id: string; label: string; remove: Partial<CatalogFilters> };

type ActiveFiltersProps = {
  filters: CatalogFilters;
  facets: Facets | undefined;
  onChange: (next: Partial<CatalogFilters>) => void;
  onReset: () => void;
};

/** `0–3 mois ✕ · Coton bio ✕ · Tout effacer`: what is filtered, each removable in one tap. */
export function ActiveFilters({ filters, facets, onChange, onReset }: ActiveFiltersProps) {
  const t = useTranslations('catalog');
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());
  if (activeFilterCount(filters) === 0) return null;

  const labelOf = (options: { value: string; label: string }[] | undefined, value: string) =>
    options?.find((option) => option.value === value)?.label ?? value;
  const without = (values: string[], value: string) => values.filter((item) => item !== value);

  const pills: Pill[] = [
    ...filters.ages.map((code) => ({
      id: `age-${code}`,
      label: ageRanges.find((range) => range.code === code)?.label ?? code,
      remove: { ages: without(filters.ages, code) },
    })),
    ...filters.sizes.map((size) => ({
      id: `size-${size}`,
      label: size,
      remove: { sizes: without(filters.sizes, size) },
    })),
    ...(filters.maxPrice === null
      ? []
      : [
          {
            id: 'price',
            label: t('upTo', { amount: formatChf(filters.maxPrice) }),
            remove: { maxPrice: null },
          },
        ]),
    ...filters.colors.map((color) => ({
      id: `color-${color}`,
      label: labelOf(facets?.colors, color),
      remove: { colors: without(filters.colors, color) },
    })),
    ...filters.materials.map((material) => ({
      id: `material-${material}`,
      label: labelOf(facets?.materials, material),
      remove: { materials: without(filters.materials, material) },
    })),
    ...filters.availability.map((option) => ({
      id: `availability-${option}`,
      label: t(`availability.${option}`),
      remove: { availability: filters.availability.filter((item) => item !== option) },
    })),
  ];

  return (
    <ul aria-label={t('activeFilters')} className="flex flex-wrap items-center gap-2">
      {pills.map((pill) => (
        <li key={pill.id}>
          <button
            type="button"
            onClick={() => {
              onChange(pill.remove);
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-tint-soleil px-3.5 text-small font-extrabold transition-colors hover:bg-soleil"
          >
            {pill.label}
            <CloseIcon className="size-4" />
            <span className="sr-only">{t('removeFilter')}</span>
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={onReset} className="min-h-10 link px-1 text-small">
          {t('clearAll')}
        </button>
      </li>
    </ul>
  );
}
