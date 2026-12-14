import { useState } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { CloseIcon, Container, Logo, MenuIcon } from '@/shared/ui';
import { HeaderActions, iconButton } from './HeaderActions';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useNavItems } from './useNavItems';

/** Sticky header: menu (phones), logo, main navigation (desktop), search, favourites, account, cart. */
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
      <Container className="flex items-center gap-2 py-2 lg:gap-3">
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

        <Link to={paths.home(locale)} className="-m-2 shrink-0 max-lg:mx-auto" onClick={close}>
          <Logo width={136} />
        </Link>

        <nav aria-label={tSite('navLabel')} className="hidden lg:block">
          <ul className="flex flex-wrap gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  className={cn(
                    'block rounded-full px-2.5 py-2.5 text-ui font-extrabold whitespace-nowrap transition-colors hover:bg-tint-soleil',
                    item.current && 'bg-tint-soleil',
                    item.accent && 'text-coeur',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <HeaderActions />
      </Container>

      {menuOpen && (
        <nav id="menu-mobile" aria-label={tSite('navLabel')} className="lg:hidden">
          <Container className="pb-4">
            <ul>
              {[
                ...items,
                {
                  href: paths.favorites(locale),
                  label: tSite('favorites'),
                  current: false,
                  accent: false,
                },
                {
                  href: paths.account(locale),
                  label: tSite('account'),
                  current: false,
                  accent: false,
                },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={close}
                    aria-current={item.current ? 'page' : undefined}
                    className={cn(
                      'block border-b-2 border-dashed border-line py-3.5 font-display text-heading font-medium',
                      item.accent && 'text-coeur',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {/* From tablets up, the picker sits in the header bar itself. */}
            <div className="pt-4 sm:hidden">
              <LanguageSwitcher onSelect={close} />
            </div>
          </Container>
        </nav>
      )}
    </header>
  );
}
