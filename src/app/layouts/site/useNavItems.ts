import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';

export type NavItem = { href: string; label: string; current: boolean; accent: boolean };

/** Main navigation: the categories from the API (gifts in Cœur), then the birth list. */
export function useNavItems(): NavItem[] {
  const t = useTranslations('site');
  const locale = useLocale();
  const { pathname } = useLocation();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));

  return [
    ...categories.map((category) => {
      const href = paths.category(locale, category.slug);
      return {
        href,
        label: category.name,
        current: pathname === href,
        accent: category.slug === 'cadeaux',
      };
    }),
    {
      href: paths.birthList(locale),
      label: t('birthList'),
      current: pathname.startsWith(paths.birthList(locale)),
      accent: false,
    },
  ];
}
