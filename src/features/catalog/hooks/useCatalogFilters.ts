import { useLocation, useNavigate, useNavigation, useSearchParams } from 'react-router';
import {
  emptyFilters,
  readCatalogFilters,
  writeCatalogFilters,
  type CatalogFilters,
} from '../lib/catalogFilters';

/**
 * A listing's filters live in the URL (shareable, back button works). Changing a filter goes back
 * to page 1; the page stays where it is on screen. While the loader fetches the next results, the
 * controls already show the URL being navigated to, so a tick never waits for the network.
 */
export function useCatalogFilters() {
  const [currentParams] = useSearchParams();
  const navigate = useNavigate();
  const navigation = useNavigation();
  const { pathname } = useLocation();
  const pending = navigation.location?.pathname === pathname ? navigation.location : undefined;
  const params = pending ? new URLSearchParams(pending.search) : currentParams;
  const filters = readCatalogFilters(params);

  const hrefFor = (next: CatalogFilters) => {
    const search = writeCatalogFilters(next, params);
    return search ? `${pathname}?${search}` : pathname;
  };

  const apply = (next: Partial<CatalogFilters>) => {
    void navigate(hrefFor({ ...filters, page: 1, ...next }), { preventScrollReset: true });
  };

  /** Removes every filter but keeps the category, the sub-category and the sorting. */
  const reset = () => {
    apply({
      ...emptyFilters,
      category: filters.category,
      subcategory: filters.subcategory,
      sort: filters.sort,
    });
  };

  return {
    filters,
    apply,
    reset,
    hrefForPage: (page: number) => hrefFor({ ...filters, page }),
    hrefForSubcategory: (subcategory: string | null) =>
      hrefFor({ ...filters, subcategory, page: 1 }),
  };
}
