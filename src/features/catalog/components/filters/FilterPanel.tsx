import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { Checkbox, Chip, ColorSwatch, isSwatch } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { Facets } from '@/features/catalog/api/schemas';
import {
  availabilityOptions,
  toggle,
  type CatalogFilters,
} from '@/features/catalog/lib/catalogFilters';
import { CategoryFilter } from './CategoryFilter';
import { FilterSection } from './FilterSection';
import { PriceFilter } from './PriceFilter';

type FilterPanelProps = {
  filters: CatalogFilters;
  facets: Facets | undefined;
  onChange: (next: Partial<CatalogFilters>) => void;
  /** Keeps ids unique when the panel shows twice (sidebar and phone sheet). */
  idPrefix: string;
};

/** Every filter of a listing: category, age, size, price, colour, material, availability. */
export function FilterPanel({ filters, facets, onChange, idPrefix }: FilterPanelProps) {
  const t = useTranslations('catalog');
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());

  return (
    <div className="flex flex-col gap-7">
      <CategoryFilter value={filters.category} onChange={onChange} />

      {ageRanges.length > 0 && (
        <FilterSection legend={t('filterAge')}>
          {ageRanges.map((range) => (
            <Checkbox
              key={range.id}
              id={`${idPrefix}-age-${range.code}`}
              label={range.label ?? range.code}
              checked={filters.ages.includes(range.code)}
              onChange={() => {
                onChange({ ages: toggle(filters.ages, range.code) });
              }}
              className="-my-1.5"
            />
          ))}
        </FilterSection>
      )}

      {facets && facets.sizes.length > 0 && (
        <FilterSection legend={t('filterSize')}>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((size) => (
              <Chip
                key={size.value}
                selected={filters.sizes.includes(size.value)}
                onClick={() => {
                  onChange({ sizes: toggle(filters.sizes, size.value) });
                }}
                className="min-h-10 px-3.5 text-small tabular-nums"
              >
                {size.label}
              </Chip>
            ))}
          </div>
        </FilterSection>
      )}

      {facets && facets.price.max > facets.price.min && (
        <FilterSection legend={t('filterPrice')}>
          <PriceFilter
            key={filters.maxPrice ?? 'all'}
            min={facets.price.min}
            max={facets.price.max}
            value={filters.maxPrice}
            onCommit={(maxPrice) => {
              onChange({ maxPrice: maxPrice >= facets.price.max ? null : maxPrice });
            }}
          />
        </FilterSection>
      )}

      {facets && facets.colors.length > 0 && (
        <FilterSection legend={t('filterColor')}>
          <div className="flex flex-wrap gap-2.5">
            {facets.colors.flatMap((color) =>
              isSwatch(color.value)
                ? [
                    <ColorSwatch
                      key={color.value}
                      swatch={color.value}
                      label={color.label}
                      selected={filters.colors.includes(color.value)}
                      onClick={() => {
                        onChange({ colors: toggle(filters.colors, color.value) });
                      }}
                    />,
                  ]
                : [],
            )}
          </div>
        </FilterSection>
      )}

      {facets && facets.materials.length > 0 && (
        <FilterSection legend={t('filterMaterial')}>
          {facets.materials.map((material) => (
            <Checkbox
              key={material.value}
              id={`${idPrefix}-material-${material.value}`}
              label={material.label}
              checked={filters.materials.includes(material.value)}
              onChange={() => {
                onChange({ materials: toggle(filters.materials, material.value) });
              }}
              className="-my-1.5"
            />
          ))}
        </FilterSection>
      )}

      <FilterSection legend={t('filterAvailability')}>
        {availabilityOptions.map((option) => (
          <Checkbox
            key={option}
            id={`${idPrefix}-availability-${option}`}
            label={t(`availability.${option}`)}
            checked={filters.availability.includes(option)}
            onChange={() => {
              onChange({ availability: toggle(filters.availability, option) });
            }}
            className="-my-1.5"
          />
        ))}
      </FilterSection>
    </div>
  );
}
