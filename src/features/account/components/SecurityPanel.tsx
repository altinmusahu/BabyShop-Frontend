import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import type { User } from '@/features/auth';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { buttonVariants, Card, CardTitle, ConfirmDialog, useToast } from '@/shared/ui';
import { useDeleteAccount } from '../api/mutations';

const MONTH_MS = 30.44 * 86_400_000;

/** Password age, a way to change it, linked Google account, and deleting the account. */
export function SecurityPanel({ user }: { user: User }) {
  const t = useTranslations('account');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const navigate = useNavigate();
  const toast = useToast();
  const remove = useDeleteAccount();
  const [confirming, setConfirming] = useState(false);
  const [now] = useState(() => Date.now());
  const months = user.passwordChangedAt
    ? Math.max(0, Math.round((now - Date.parse(user.passwordChangedAt)) / MONTH_MS))
    : null;

  return (
    <Card className="flex flex-col gap-4">
      <CardTitle>{t('securityTitle')}</CardTitle>
      {months !== null && <p className="text-encre/80">{t('passwordAge', { months })}</p>}
      <Link
        to={paths.forgotPassword(locale)}
        className={buttonVariants({ variant: 'ghost', className: 'self-start' })}
      >
        {t('changePassword')}
      </Link>
      <p className="text-ui text-encre/80">
        {t('googleLabel')}{' '}
        <strong className={user.googleLinked ? 'text-sapin' : undefined}>
          {user.googleLinked ? t('googleLinked') : t('googleNotLinked')}
        </strong>
      </p>
      <button
        type="button"
        onClick={() => {
          setConfirming(true);
        }}
        className="mt-auto link self-start pt-6 text-ui text-encre"
      >
        {t('deleteAccount')}
      </button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('deleteAccountTitle')}
        body={t('deleteAccountBody')}
        confirmLabel={t('deleteAccountConfirm')}
        loading={remove.isPending}
        onConfirm={() => {
          remove.mutate(undefined, {
            onSuccess: () => {
              toast(t('accountDeleted'));
              void navigate(paths.home(locale));
            },
            onError: (error) => {
              toast(userMessage(error, tErrors));
            },
          });
        }}
      />
    </Card>
  );
}
