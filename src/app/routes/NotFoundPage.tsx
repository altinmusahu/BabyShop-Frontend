import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, Container } from '@/shared/ui';

/** "Oups, cette page s'est perdue comme une chaussette": back home, or search. */
export function NotFoundPage() {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <Container className="grid items-center gap-10 py-12 sm:py-20 md:grid-cols-[1fr_1.3fr]">
      <title>{`${t('errors.notFoundTitle')} · ${t('common.siteName')}`}</title>
      <meta name="robots" content="noindex" />
      <div
        aria-hidden="true"
        className="mx-auto grid aspect-square w-full max-w-[380px] place-items-center rounded-full bg-tint-ciel"
      >
        <img src="/illustrations/socks.svg" alt="" className="w-1/2 -rotate-6 sticker" />
      </div>
      <div className="flex flex-col gap-5">
        <p className="font-display text-[6rem] leading-none font-semibold text-coeur">404</p>
        <h1 className="text-title">{t('errors.notFoundTitle')}</h1>
        <p className="text-body sm:text-heading sm:font-normal">{t('errors.notFoundBody')}</p>
        <div className="flex flex-wrap gap-3">
          <Link to={paths.home(locale)} className={buttonVariants({ size: 'lg' })}>
            {t('errors.backHome')}
          </Link>
          <Link
            to={paths.search(locale)}
            className={buttonVariants({ size: 'lg', variant: 'ghost' })}
          >
            {t('common.search')}
          </Link>
        </div>
      </div>
    </Container>
  );
}
