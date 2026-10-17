import { useState } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { CartButton } from '@/features/cart';
import { paths } from '@/shared/i18n/paths';
import { CloseIcon, Container, Logo, MenuIcon, SearchIcon } from '@/shared/ui';
import { useNavItems } from './useNavItems';

const iconButton =
  'grid size-12 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-tint-ciel';

/** Sticky header: menu (phones), logo, main navigation (desktop), search and cart. */
export function SiteHeader() {
  const t = useTranslations('common');
  const tSite = useTranslations('site');
  const locale = useLocale();
  const items = useNavItems();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => {
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-papier/95 backdrop-blur-md">
      <Container className="flex items-center gap-3 py-2 lg:gap-6">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="menu-mobile"
          aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
          onClick={() => {
            setMenuOpen(!menuOpen);
          }}
          className={`${iconButton} lg:hidden`}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link to={paths.home(locale)} className="-m-2 shrink-0" onClick={close}>
          <Logo width={136} />
        </Link>

        <nav aria-label={tSite('navLabel')} className="hidden lg:block">
          <ul className="flex flex-wrap gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  preventScrollReset
                  className="block rounded-full px-3.5 py-2.5 text-ui font-extrabold transition-colors hover:bg-tint-soleil"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <Link to={paths.search(locale)} aria-label={t('search')} className={iconButton}>
            <SearchIcon />
          </Link>
          <CartButton />
        </div>
      </Container>

      {menuOpen && (
        <nav id="menu-mobile" aria-label={tSite('navLabel')} className="lg:hidden">
          <Container className="pb-4">
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    preventScrollReset
                    onClick={close}
                    className="block border-b-2 border-dashed border-line py-3.5 font-display text-heading font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      )}
    </header>
  );
}
