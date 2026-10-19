import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { Container, Logo } from '@/shared/ui';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useNavItems } from './useNavItems';

const paymentMethods = ['TWINT', 'VISA', 'Mastercard', 'PostFinance'];
const linkClass = 'inline-block py-1 font-bold hover:text-deep';

export function SiteFooter() {
  const t = useTranslations('site');
  const items = useNavItems();

  return (
    <footer className="mt-16 border-t-2 border-line bg-white py-14 text-ui">
      <Container className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex flex-col items-start gap-4">
          <Logo width={180} className="-m-3" />
          <p className="max-w-[26em]">{t('footerAbout')}</p>
          <ul aria-label={t('paymentLabel')} className="flex flex-wrap gap-2">
            {paymentMethods.map((method) => (
              <li
                key={method}
                className="rounded-full border-2 border-line px-3 py-1 text-small font-extrabold"
              >
                {method}
              </li>
            ))}
          </ul>
        </div>

        <nav aria-labelledby="footer-shop">
          <h2 id="footer-shop" className="mb-3 text-body font-medium">
            {t('footerShop')}
          </h2>
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link to={item.href} preventScrollReset className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 text-body font-medium">{t('footerBabyin')}</h2>
          <a href="https://babyin.ch/" target="_blank" rel="noopener" className={linkClass}>
            {t('insurance')}
          </a>
        </div>
      </Container>

      <Container className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-line pt-6 text-small">
        <p>{t('copyright', { year: new Date().getFullYear() })}</p>
        <p>{t('pricesNote')}</p>
        <LanguageSwitcher />
      </Container>
    </footer>
  );
}
