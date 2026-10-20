import { useEffect, useState } from 'react';
import { useTranslations } from 'use-intl';
import { useForgotPassword } from '@/features/auth';

const WAIT_SECONDS = 60;

/** "Rien reçu ? Renvoyer dans 60 s": a countdown before the link can be sent again. */
export function ResendLink({ email }: { email: string }) {
  const t = useTranslations('auth');
  const [seconds, setSeconds] = useState(WAIT_SECONDS);
  const resend = useForgotPassword();

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => {
      setSeconds(seconds - 1);
    }, 1000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [seconds]);

  if (seconds > 0) return <p className="font-bold">{t('resendIn', { seconds })}</p>;

  return (
    <p className="font-bold">
      {t.rich('resend', {
        link: (chunks) => (
          <button
            type="button"
            className="link"
            onClick={() => {
              resend.mutate({ email });
              setSeconds(WAIT_SECONDS);
            }}
          >
            {chunks}
          </button>
        ),
      })}
    </p>
  );
}
