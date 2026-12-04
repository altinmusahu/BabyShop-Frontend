import { Link, useNavigate, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { RegisterForm, SocialButtons } from '@/features/auth';
import { paths, safeReturnPath } from '@/shared/i18n/paths';
import { Heart, useToast } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { AuthSplit } from './AuthSplit';

const perks = ['registerPerk1', 'registerPerk2', 'registerPerk3', 'registerPerk4'] as const;

/** `/fr/inscription`: the account form beside what an account brings. */
export function RegisterPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const returnTo = safeReturnPath(params.get('retour')) ?? paths.account(locale);

  return (
    <AuthSplit
      tint="menthe"
      align="start"
      illustration="/illustrations/onesie-mint.svg"
      asideTitle={t('registerAsideTitle')}
      aside={
        <ul className="flex flex-col gap-2 font-bold">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2">
              <Heart className="text-encre" />
              {t(perk)}
            </li>
          ))}
        </ul>
      }
    >
      <PageMeta title={t('registerMetaTitle')} />
      <div className="flex flex-col gap-6">
        <h1 className="text-title">{t('registerTitle')}</h1>
        {/* Google creates the account on the spot, already signed in. */}
        <SocialButtons
          returnUrl={returnTo}
          onSignedIn={() => {
            toast(t('signedInShort'));
            void navigate(returnTo, { replace: true });
          }}
        />
        <p className="flex items-center gap-4 text-small font-bold text-encre/70 before:h-0.5 before:flex-1 before:bg-line after:h-0.5 after:flex-1 after:bg-line">
          {t('orWithEmail')}
        </p>
        <RegisterForm
          onRegistered={() => {
            toast(t('accountCreatedShort'));
            void navigate(returnTo, { replace: true });
          }}
        />
        <p className="text-center font-bold">
          {t.rich('hasAccount', {
            link: (chunks) => (
              <Link to={paths.login(locale, params.get('retour') ?? undefined)} className="link">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </AuthSplit>
  );
}
