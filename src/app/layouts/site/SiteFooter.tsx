import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { catalogQueries } from '@/features/catalog';
import { paths } from '@/shared/i18n/paths';
import { Container, Logo } from '@/shared/ui';
import { LanguageSwitcher } from './LanguageSwitcher';

const paymentMethods = ['TWINT', 'VISA', 'Mastercard', 'PostFinance', 'Facture'];
const linkClass = 'inline-block py-1 text-encre/80 hover:text-deep';

type Column = {
  id: string;
  title: string;
  links: { href: string; label: string; external?: boolean }[];
};

export function SiteFooter() {
  const t = useTranslations('site');
  const locale = useLocale();
  const { data: categories = [] } = useQuery(catalogQueries.categories(locale));
  const shop = [
    { href: paths.shop(locale), label: t('tabShop') },
    ...categories.map((category) => ({
      href: paths.shop(locale, category.categoryId),
      label: category.name,
    })),
    { href: paths.birthList(locale), label: t('birthList') },
  ];

  const columns: Column[] = [
    { id: 'shop', title: t('footerShop'), links: shop },
    {
      id: 'help',
      title: t('footerHelp'),
      links: [
        { href: paths.track(locale), label: t('trackOrder') },
        { href: paths.returns(locale), label: t('makeReturn') },
        { href: paths.deliveryReturns(locale), label: t('delivery') },
        { href: paths.sizeGuide(locale), label: t('sizeGuide') },
        { href: paths.help(locale), label: t('faq') },
        { href: paths.contact(locale), label: t('contact') },
      ],
    },
    {
      id: 'account',
      title: t('footerAccount'),
      links: [
        { href: paths.login(locale), label: t('signIn') },
        { href: paths.register(locale), label: t('register') },
        { href: paths.orders(locale), label: t('myOrders') },
        { href: paths.favorites(locale), label: t('favorites') },
      ],
    },
    {
      id: 'babyin',
      title: t('footerBabyin'),
      links: [
        { href: paths.about(locale), label: t('about') },
        { href: paths.journal(locale), label: t('journal') },
        { href: 'https://babyin.ch/', label: t('insurance'), external: true },
      ],
    },
  ];

  return (
    <footer className="mt-16 border-t-2 border-line bg-papier py-14 text-body">
      <Container className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-4">
          <Logo width={190} className="-m-3" />
          <p className="max-w-[26em] text-ui text-encre/80">{t('footerAbout')}</p>
          <ul aria-label={t('paymentLabel')} className="flex flex-wrap gap-2">
            {paymentMethods.map((method) => (
              <li
                key={method}
                className="rounded-full border-2 border-line bg-white px-3 py-1 text-small font-extrabold"
              >
                {method}
              </li>
            ))}
          </ul>
        </div>
        {columns.map((column) => (
          <nav key={column.id} aria-labelledby={`footer-${column.id}`}>
            <h2 id={`footer-${column.id}`} className="mb-3 text-heading font-medium">
              {column.title}
            </h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a href={link.href} target="_blank" rel="noopener" className={linkClass}>
                      {link.label}
                    </a>
                  ) : (
                    <Link to={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <Container className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-line pt-6 text-small text-encre/80">
        <p>
          {t('copyright', { year: new Date().getFullYear() })} · {t('pricesNote')}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            to={paths.legal(locale, 'cgv')}
            className="underline underline-offset-4 hover:text-deep"
          >
            {t('terms')}
          </Link>
          <Link
            to={paths.legal(locale, 'confidentialite')}
            className="underline underline-offset-4 hover:text-deep"
          >
            {t('privacy')}
          </Link>
          <Link
            to={paths.legal(locale, 'mentions-legales')}
            className="underline underline-offset-4 hover:text-deep"
          >
            {t('imprint')}
          </Link>
          <LanguageSwitcher />
        </div>
      </Container>
    </footer>
  );
}
