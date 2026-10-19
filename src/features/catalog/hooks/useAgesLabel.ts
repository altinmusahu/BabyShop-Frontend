import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { catalogQueries } from '../api/queries';
import { describeAges } from '../lib/ages';

/** `(ageRangeIds) => '0–3 · 3–6 mois'`, in the visitor's language. */
export function useAgesLabel() {
  const t = useTranslations('catalog');
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());

  return (ageRangeIds: readonly string[]) => {
    const ages = describeAges(ageRangeIds, ageRanges);
    if (!ages) return '';
    return ages.kind === 'span'
      ? t('agesSpan', { from: ages.from, to: ages.to })
      : t('agesList', { ranges: ages.ranges });
  };
}
