import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { ForgotPasswordForm, ResetPasswordForm } from '@/features/auth';
import { paths } from '@/shared/i18n/paths';
import { ArrowIcon, Card, Container, useToast } from '@/shared/ui';
import { PageMeta } from '../PageMeta';
import { PageHeading } from '../shared/PageHeading';
import { ResendLink } from './ResendLink';

export function ForgotPasswordPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const token = params.get('jeton');
  const [sentTo, setSentTo] = useState<string | null>(null);

  return (
    <Container className="flex flex-col gap-8 py-8 sm:py-12">
      <PageMeta title={t('forgotMetaTitle')} />
      <PageHeading title={t('forgotTitle')} />
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <p className="eyebrow text-encre/65">{t('step1')}</p>
          <h2 className="text-heading font-medium">{t('forgotHeading')}</h2>
          <p className="text-encre/80">{t('forgotBody')}</p>
          <ForgotPasswordForm onSent={setSentTo} />
          <Link
            to={paths.login(locale)}
            className="inline-flex link items-center gap-1.5 self-center"
          >
            <ArrowIcon direction="left" />
            {t('backToLogin')}
          </Link>
        </Card>
        <Card tone="menthe" className="flex flex-col gap-4" aria-live="polite">
          <p className="eyebrow text-sapin">{t('step2')}</p>
          <img src="/illustrations/gift-mint.svg" alt="" className="w-24 sticker" />
          <h2 className="text-heading font-medium">{t('checkInbox')}</h2>
          <p className="text-encre/80">
            {sentTo
              ? t.rich('checkInboxBody', {
                  email: sentTo,
                  strong: (chunks) => <strong>{chunks}</strong>,
                })
              : t('checkInboxWaiting')}
          </p>
          {sentTo && <ResendLink email={sentTo} key={sentTo} />}
        </Card>
      </div>
      <Card className="flex flex-col gap-4">
        <p className="eyebrow text-encre/65">{t('step3')}</p>
        <h2 className="text-heading font-medium">{t('resetHeading')}</h2>
        {token ? (
          <ResetPasswordForm
            token={token}
            onDone={() => {
              toast(t('passwordChanged'));
              void navigate(paths.account(locale), { replace: true });
            }}
          />
        ) : (
          <p className="text-encre/80">{t('resetWaiting')}</p>
        )}
      </Card>
    </Container>
  );
}
