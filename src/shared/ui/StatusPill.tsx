import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

const pillVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-small font-extrabold whitespace-nowrap',
  {
    variants: {
      tone: {
        /** On its way, waiting. */
        soleil: 'bg-tint-soleil text-encre',
        /** Done, delivered, in stock. */
        menthe: 'bg-tint-menthe text-sapin',
        /** Information, default address, refunded. */
        ciel: 'bg-tint-ciel text-deep',
        /** Gift, maternity, due date. */
        coeur: 'bg-tint-coeur text-encre',
        /** Sold out, needs attention. */
        peche: 'bg-tint-peche text-encre',
        neutral: 'bg-white text-encre ring-2 ring-line ring-inset',
      },
    },
    defaultVariants: { tone: 'ciel' },
  },
);

export type StatusTone = NonNullable<VariantProps<typeof pillVariants>['tone']>;

type StatusPillProps = ComponentProps<'span'> & VariantProps<typeof pillVariants>;

/** Small status label on a tint ("En route", "Livrée le 04.10.2026", "Par défaut"). */
export function StatusPill({ tone, className, ...props }: StatusPillProps) {
  return <span className={cn(pillVariants({ tone }), className)} {...props} />;
}
