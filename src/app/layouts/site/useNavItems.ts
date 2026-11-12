import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';

export type NavItem = { href: string; label: string; current: boolean; accent: boolean };

/** How many categories fit in the desktop header next to the logo and the actions. */
const MAX_CATEGORIES = 6;

/**
 * Main navigation: the first categories (each opens the shop on it), then the birth list. Until
 * the categories load (or if they fail), a single "Boutique" link stands in for them.
 */
export function useNavItems(): NavItem[] {
  const t = useTranslations('site');
  const locale = useLocale();
  const { pathname, search } = useLocation();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));

  const onShop = pathname.startsWith(paths.shop(locale));
  const currentCategory = onShop ? new URLSearchParams(search).get('categorie') : null;

  const shopItems: NavItem[] =
    categories.length > 0
      ? categories.slice(0, MAX_CATEGORIES).map((category) => ({
          href: paths.shop(locale, category.categoryId),
          label: category.name,
          current: currentCategory === category.categoryId,
          accent: false,
        }))
      : [{ href: paths.shop(locale), label: t('tabShop'), current: onShop, accent: false }];

  return [
    ...shopItems,
    {
      href: paths.birthList(locale),
      label: t('birthList'),
      current: pathname.startsWith(paths.birthList(locale)),
      accent: true,
    },
  ];
}
