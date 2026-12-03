import { NavLink } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { GiftIcon, HeartIcon, HomeIcon, SearchIcon, UserIcon } from '@/shared/ui';

/**
 * Phones, on the home page and in the account: Accueil · Boutique · Liste · Favoris · Compte.
 * The cart stays in the header. `data-tab-bar` makes room for it at the bottom (globals.css).
 */
export function MobileTabBar() {
  const t = useTranslations('site');
  const locale = useLocale();
  const tabs = [
    { href: paths.home(locale), label: t('tabHome'), icon: <HomeIcon />, end: true },
    { href: paths.shop(locale), label: t('tabShop'), icon: <SearchIcon />, end: false },
    { href: paths.birthList(locale), label: t('tabList'), icon: <GiftIcon />, end: false },
    { href: paths.favorites(locale), label: t('favorites'), icon: <HeartIcon />, end: false },
    { href: paths.account(locale), label: t('account'), icon: <UserIcon />, end: true },
  ];

  return (
    <nav
      aria-label={t('tabsLabel')}
      data-tab-bar=""
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-papier pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <NavLink
              to={tab.href}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-16 flex-col items-center justify-center gap-0.5 text-small font-extrabold',
                  isActive ? 'text-deep' : 'text-encre/65',
                )
              }
            >
              {tab.icon}
              {tab.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
