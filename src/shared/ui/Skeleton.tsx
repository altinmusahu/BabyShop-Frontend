import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/** Loading placeholder: a soft tint shimmer, never grey. Size and shape it with classes. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-shimmer rounded-card bg-[linear-gradient(90deg,var(--color-tint-peche)_25%,var(--color-papier)_50%,var(--color-tint-peche)_75%)] bg-[length:200%_100%]',
        className,
      )}
      {...props}
    />
  );
}
