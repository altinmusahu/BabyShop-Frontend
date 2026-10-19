import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/** Page width (1220px) with the 16px phone gutter, 32px from tablets up. */
export function Container({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-[1220px] px-4 sm:px-8', className)} {...props} />;
}
