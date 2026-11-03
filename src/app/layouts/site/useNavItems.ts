import { useLocation } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';

export type NavItem = { href: string; label: string; current: boolean; accent: boolean };

/** Main navigation: the shop (categories are chips on its page), then the birth list. */
export function useNavItems(): NavItem[] {
  const t = useTranslations('site');
  const locale = useLocale();
  const { pathname } = useLocation();

  return [
    {
      href: paths.shop(locale),
      label: t('tabShop'),
      current: pathname.startsWith(paths.shop(locale)),
      accent: false,
    },
    {
      href: paths.birthList(locale),
      label: t('birthList'),
      current: pathname.startsWith(paths.birthList(locale)),
      accent: false,
    },
  ];
}
