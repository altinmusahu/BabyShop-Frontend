import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { useToast } from '@/shared/ui';
import { useExternalSignIn } from '../api/mutations';

const buttonClass =
  'min-h-14 cursor-pointer rounded-full bg-white px-5 font-extrabold ring-2 ring-line transition-colors ring-inset hover:ring-pervenche disabled:opacity-50';

/** "Continuer avec Google / Apple". Where the provider sends the customer back to is `returnUrl`. */
export function SocialButtons({ returnUrl, className }: { returnUrl: string; className?: string }) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const external = useExternalSignIn();

  const start = (provider: 'google' | 'apple') => {
    external.mutate(
      { provider, returnUrl: new URL(returnUrl, window.location.origin).toString() },
      {
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  return (
    <div className={cn('grid gap-3 sm:grid-cols-2', className)}>
      <button
        type="button"
        className={buttonClass}
        disabled={external.isPending}
        onClick={() => {
          start('google');
        }}
      >
        {t('withGoogle')}
      </button>
      <button
        type="button"
        className={buttonClass}
        disabled={external.isPending}
        onClick={() => {
          start('apple');
        }}
      >
        {t('withApple')}
      </button>
    </div>
  );
}
