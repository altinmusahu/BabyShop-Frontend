import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/** Le soleil: a Soleil circle placed behind hero products and empty states. Size it with classes. */
export function Sun({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden="true"
      className={cn('block aspect-square rounded-full bg-soleil', className)}
      {...props}
    />
  );
}
