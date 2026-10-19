import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog';
import { homeWithFilters, paths } from '@/shared/i18n/paths';

export type NavItem = { href: string; label: string };

/**
 * Main navigation: the categories from the API, then the birth list. Categories open the home
 * grid filtered until category pages exist (they will link to `paths.category`).
 */
export function useNavItems(): NavItem[] {
  const t = useTranslations('site');
  const locale = useLocale();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));

  return [
    ...categories.map((category) => ({
      href: homeWithFilters(locale, { categorie: category.slug }),
      label: category.name,
    })),
    { href: paths.birthList(locale), label: t('birthList') },
  ];
}
