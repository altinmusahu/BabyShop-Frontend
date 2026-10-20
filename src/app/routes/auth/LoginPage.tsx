import { Link, useNavigate, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { LoginForm } from '@/features/auth';
import { paths, safeReturnPath } from '@/shared/i18n/paths';
import { useToast } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { AuthSplit } from './AuthSplit';

export function LoginPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const returnTo = safeReturnPath(params.get('retour')) ?? paths.account(locale);

  return (
    <AuthSplit
      tint="soleil"
      illustration="/illustrations/hero-bunny.svg"
      asideTitle={t('welcomeBack')}
      aside={<p className="max-w-[24em]">{t('welcomeBackBody')}</p>}
    >
      <PageMeta title={t('loginMetaTitle')} />
      <div className="flex flex-col gap-6">
        <h1 className="text-title">{t('loginTitle')}</h1>
        <LoginForm
          returnTo={returnTo}
          onSignedIn={() => {
            toast(t('signedInShort'));
            void navigate(returnTo, { replace: true });
          }}
        />
        <p className="text-center font-bold">
          {t.rich('noAccount', {
            link: (chunks) => (
              <Link to={paths.register(locale, params.get('retour') ?? undefined)} className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
        <p className="rounded-card bg-tint-ciel px-5 py-4 text-center text-ui">
          {t.rich('guestOrder', {
            link: (chunks) => (
              <Link to={paths.track(locale)} className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </AuthSplit>
  );
}
