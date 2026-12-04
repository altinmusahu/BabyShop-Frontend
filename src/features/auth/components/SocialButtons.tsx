import { useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { useToast } from '@/shared/ui';
import { useExternalSignIn } from '../api/mutations';
import { GoogleSignInButton } from './GoogleSignInButton';

const buttonClass =
  'min-h-14 cursor-pointer rounded-full bg-white px-5 font-extrabold ring-2 ring-line transition-colors ring-inset hover:ring-pervenche disabled:opacity-50';

type SocialButtonsProps = {
  /** Where to go once signed in (Apple sends the customer back there too). */
  returnUrl: string;
  /** Once signed in with Google; by default, a toast and `returnUrl`. */
  onSignedIn?: () => void;
  className?: string;
};

/** "Continuer avec Google / Apple". Google signs in on the spot (button or One Tap). */
export function SocialButtons({ returnUrl, onSignedIn, className }: SocialButtonsProps) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const navigate = useNavigate();
  const external = useExternalSignIn();

  const signedIn =
    onSignedIn ??
    (() => {
      toast(t('signedInShort'));
      void navigate(returnUrl, { replace: true });
    });

  return (
    <div className={cn('grid gap-3 sm:grid-cols-2', className)}>
      <GoogleSignInButton onSignedIn={signedIn} />
      <button
        type="button"
        className={buttonClass}
        disabled={external.isPending}
        onClick={() => {
          external.mutate(
            { provider: 'apple', returnUrl: new URL(returnUrl, window.location.origin).toString() },
            {
              onError: (error) => {
                toast(userMessage(error, tErrors));
              },
            },
          );
        }}
      >
        {t('withApple')}
      </button>
    </div>
  );
}
