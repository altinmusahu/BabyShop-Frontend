import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { passwordStrength } from '../lib/passwordStrength';

/** Four bars under the password and a word about it ("Bon mot de passe · 10 caractères minimum"). */
export function PasswordStrength({ password, id }: { password: string; id: string }) {
  const t = useTranslations('auth');
  const score = passwordStrength(password);
  const labels = [
    'strengthEmpty',
    'strengthShort',
    'strengthFair',
    'strengthGood',
    'strengthGreat',
  ] as const;

  return (
    <div className="flex flex-col gap-1.5 px-1" aria-live="polite">
      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              'h-1.5 rounded-full',
              step <= score ? (score >= 3 ? 'bg-sapin' : 'bg-soleil') : 'bg-line',
            )}
          />
        ))}
      </div>
      <p id={id} className={cn('text-small font-bold', score >= 3 && 'text-sapin')}>
        {t(labels[score])} · {t('minLength')}
      </p>
    </div>
  );
}
