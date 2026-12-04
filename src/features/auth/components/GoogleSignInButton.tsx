import { useEffect, useRef } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { sessionStore } from '@/shared/api/session';
import { env } from '@/shared/config/env';
import { cn } from '@/shared/lib/cn';
import { useToast } from '@/shared/ui';
import { useGoogleSignIn } from '../api/mutations';
import { loadGoogleIdentity, type GoogleAccountsId } from '../lib/googleIdentity';

/** Google draws its button at a fixed width, between 200 and 400 px. */
const buttonWidth = (slot: HTMLElement) => Math.min(400, Math.max(200, slot.offsetWidth));

type GoogleSignInButtonProps = {
  onSignedIn: () => void;
  className?: string;
};

/**
 * Google's own "Continue with Google" button, plus One Tap: the account chooser Google shows in
 * the corner. A customer who already used Google here is signed in automatically (`auto_select`).
 * Renders nothing when `VITE_GOOGLE_CLIENT_ID` is not set.
 */
export function GoogleSignInButton({ onSignedIn, className }: GoogleSignInButtonProps) {
  const clientId = env.VITE_GOOGLE_CLIENT_ID;
  const locale = useLocale();
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const google = useGoogleSignIn();
  const slot = useRef<HTMLDivElement>(null);

  // Google calls back long after the effect ran: always reach the latest props through a ref.
  const latest = useRef({ mutate: google.mutate, onSignedIn, toast, tErrors });
  useEffect(() => {
    latest.current = { mutate: google.mutate, onSignedIn, toast, tErrors };
  });

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    let accounts: GoogleAccountsId | undefined;

    loadGoogleIdentity()
      .then((id) => {
        const parent = slot.current;
        if (cancelled || !parent) return;
        accounts = id;
        id.initialize({
          client_id: clientId,
          callback: ({ credential }) => {
            const { mutate, onSignedIn: done, toast: show, tErrors: te } = latest.current;
            mutate(credential, {
              onSuccess: done,
              onError: (error) => {
                show(userMessage(error, te));
              },
            });
          },
          auto_select: true,
          cancel_on_tap_outside: true,
          context: 'signin',
          itp_support: true,
          use_fedcm_for_prompt: true,
        });
        id.renderButton(parent, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'center',
          width: buttonWidth(parent),
          locale,
        });
        // One Tap only for guests: a signed-in customer has nothing to choose.
        if (!sessionStore.get()) id.prompt();
      })
      .catch(() => {
        // Script blocked (ad blocker, offline): the e-mail form still works.
      });

    return () => {
      cancelled = true;
      accounts?.cancel();
    };
  }, [clientId, locale]);

  if (!clientId) return null;

  return (
    <div
      className={cn(
        'flex min-h-14 items-center justify-center',
        google.isPending && 'pointer-events-none opacity-50',
        className,
      )}
      aria-busy={google.isPending}
    >
      <div ref={slot} className="w-full [&>div]:mx-auto" />
    </div>
  );
}
