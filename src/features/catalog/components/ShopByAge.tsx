import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { ageTone, type AgeTone } from '@/shared/lib/sizes';
import { AgeCard, SectionHeading } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import { useProductFilters } from '../hooks/useProductFilters';

const illustrations: Record<AgeTone, string> = {
  soleil: '/illustrations/age-0.svg',
  menthe: '/illustrations/age-3.svg',
  peche: '/illustrations/age-6.svg',
  ciel: '/illustrations/age-12.svg',
};

/** "Quel âge a votre petit bout ?" — one card per age range; a card filters the home grid. */
export function ShopByAge() {
  const t = useTranslations('catalog');
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());
  const { selection, select } = useProductFilters();

  return (
    <section aria-labelledby="shop-by-age" className="py-12 sm:py-16">
      <SectionHeading id="shop-by-age" eyebrow={t('byAgeEyebrow')} title={t('byAgeTitle')} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {ageRanges.map((range) => {
          const tone = ageTone(range.minMonths);
          const selected = selection.age === range.code;
          return (
            <AgeCard
              key={range.id}
              ageLabel={range.label ?? range.code}
              sizeLabel={range.sizeLabel}
              tone={tone}
              selected={selected}
              illustration={<img src={illustrations[tone]} alt="" className="size-full" />}
              onClick={() => {
                select({ age: selected ? null : range.code });
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
