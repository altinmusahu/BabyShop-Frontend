import { NavLink } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { useCartCount } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { BagIcon, HeartIcon, HomeIcon, SearchIcon, UserIcon } from '@/shared/ui';

/** Phones, in the account: Accueil · Boutique · Favoris · Panier · Compte. */
export function MobileTabBar() {
  const t = useTranslations('site');
  const locale = useLocale();
  const count = useCartCount();
  const tabs = [
    { href: paths.home(locale), label: t('tabHome'), icon: <HomeIcon />, end: true },
    { href: paths.search(locale), label: t('tabShop'), icon: <SearchIcon />, end: false },
    { href: paths.favorites(locale), label: t('favorites'), icon: <HeartIcon />, end: false },
    { href: paths.cart(locale), label: t('tabCart', { count }), icon: <BagIcon />, end: false },
    { href: paths.account(locale), label: t('account'), icon: <UserIcon />, end: true },
  ];

  return (
    <nav
      aria-label={t('tabsLabel')}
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
