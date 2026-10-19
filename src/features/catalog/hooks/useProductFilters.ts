import { useNavigate, useSearchParams } from 'react-router';
import { useLocale } from 'use-intl';
import { homeWithFilters } from '@/shared/i18n/paths';
import { readFilters, type FilterSelection } from '../lib/filters';

/** The home grid's filters live in the URL, so a filtered view can be shared or bookmarked. */
export function useProductFilters() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const locale = useLocale();
  const selection = readFilters(searchParams);

  /** Changes the filters and brings the grid into view (`#produits`). */
  const select = (next: Partial<FilterSelection>) => {
    void navigate(homeWithFilters(locale, { ...selection, ...next }), {
      preventScrollReset: true,
    });
  };

  return { selection, select };
}
