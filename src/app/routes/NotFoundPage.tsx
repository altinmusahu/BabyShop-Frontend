import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { buttonVariants, Sun } from '@/shared/ui';

export function NotFoundPage() {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <title>{`${t('errors.notFoundTitle')} · ${t('common.siteName')}`}</title>
      <meta name="robots" content="noindex" />
      <Sun className="w-28" />
      <h1 className="text-title">{t('errors.notFoundTitle')}</h1>
      <p>{t('errors.notFoundBody')}</p>
      <Link to={`/${locale}`} className={buttonVariants()}>
        {t('errors.backHome')}
      </Link>
    </div>
  );
}
