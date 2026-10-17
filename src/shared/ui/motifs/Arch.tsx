import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/** L'arche: a rounded-top window that frames photos and illustrations. Pick its tint with classes. */
export function Arch({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('overflow-hidden rounded-t-full rounded-b-card bg-tint-peche', className)}
      {...props}
    >
      {children}
    </div>
  );
}
