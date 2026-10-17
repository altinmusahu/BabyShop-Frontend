import { Outlet } from 'react-router';
import { useTranslations } from 'use-intl';
import { Ribbon } from './site/Ribbon';
import { SiteFooter } from './site/SiteFooter';
import { SiteHeader } from './site/SiteHeader';
import { useScrollToHash } from './site/useScrollToHash';

/** Ribbon, sticky header, page and footer: the frame of every shop page. */
export function ShopLayout() {
  const t = useTranslations('common');
  useScrollToHash();

  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-50 rounded-full bg-white px-5 py-3 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('skipToContent')}
      </a>
      <Ribbon />
      <SiteHeader />
      <main id="contenu" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}
