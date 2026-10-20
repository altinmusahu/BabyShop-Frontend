import { useState, type ComponentProps } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { inputClassName } from './inputClassName';

/** Password field with an "Afficher / Masquer" button inside, so typos can be checked. */
export function PasswordInput({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const t = useTranslations('common');
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        className={cn(inputClassName, 'pr-28', className)}
        {...props}
      />
      <button
        type="button"
        aria-pressed={visible}
        onClick={() => {
          setVisible(!visible);
        }}
        className="absolute top-1/2 right-1.5 min-h-10 -translate-y-1/2 cursor-pointer rounded-full bg-tint-ciel px-4 text-small font-extrabold transition-colors hover:bg-ciel"
      >
        {visible ? t('hidePassword') : t('showPassword')}
      </button>
    </div>
  );
}
