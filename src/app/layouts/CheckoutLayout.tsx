import { Link, Outlet, useMatches } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { CheckoutSteps, CheckoutSummary, type CheckoutStep } from '@/features/checkout';
import { paths } from '@/shared/i18n/paths';
import { Container, LockIcon, Logo } from '@/shared/ui';

const isStep = (value: unknown): value is CheckoutStep =>
  value === 'contact' || value === 'shipping' || value === 'payment';

/** Checkout frame: logo, steps and "Paiement sécurisé", the step on the left, the order on the right. */
export function CheckoutLayout() {
  const t = useTranslations('checkout');
  const locale = useLocale();
  const step = useMatches()
    .map((match) => (match.handle as { step?: unknown } | undefined)?.step)
    .find(isStep);

  return (
    <>
      <header className="border-b-2 border-line">
        <Container className="flex flex-col gap-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to={paths.home(locale)} className="-m-2">
              <Logo width={150} />
            </Link>
            <p className="flex items-center gap-2 text-ui font-extrabold text-sapin">
              <LockIcon className="size-5" />
              {t('secure')}
            </p>
          </div>
          {step && <CheckoutSteps current={step} />}
        </Container>
      </header>
      <main id="contenu" tabIndex={-1} className="outline-none">
        <Container className="grid gap-8 py-8 lg:grid-cols-[1fr_24rem] lg:gap-12 lg:py-12">
          <div className="min-w-0">
            <Outlet />
          </div>
          <aside aria-label={t('summaryTitle')} className="lg:sticky lg:top-8 lg:self-start">
            <CheckoutSummary />
          </aside>
        </Container>
      </main>
      <footer className="py-10 text-center text-small text-encre/80">
        <Container className="flex flex-wrap justify-center gap-x-2 gap-y-1">
          <span>© {new Date().getFullYear()} babyin</span>·
          <Link to={paths.legal(locale, 'cgv')} className="link font-bold">
            CGV
          </Link>
          ·
          <Link to={paths.legal(locale, 'confidentialite')} className="link font-bold">
            {t('privacy')}
          </Link>
          ·
          <Link to={paths.help(locale)} className="link font-bold">
            {t('footerHelp')}
          </Link>
        </Container>
      </footer>
    </>
  );
}
