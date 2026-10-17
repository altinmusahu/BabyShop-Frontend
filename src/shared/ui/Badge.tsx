import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-small font-extrabold whitespace-nowrap',
  {
    variants: {
      tone: {
        /** Offers and product highlights ("Coton bio"): white on Cœur. */
        coeur: 'bg-coeur text-white',
        /** Neutral information on a tinted panel. */
        neutral: 'bg-white text-encre',
        /** Quiet status on white or Papier. */
        outline: 'bg-white text-encre ring-2 ring-line ring-inset',
      },
    },
    defaultVariants: { tone: 'coeur' },
  },
);

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ tone, className, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
