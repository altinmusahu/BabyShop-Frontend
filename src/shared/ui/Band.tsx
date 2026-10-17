import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

const bandVariants = cva(
  'relative grid items-center gap-10 overflow-hidden rounded-card p-7 sm:p-10 lg:p-16',
  {
    variants: {
      tone: {
        /** The screen's one bright block (brand rule 2). */
        soleil: 'bg-soleil',
        /** Bright block with white text (approved pair, 4.6:1). */
        coeur: 'bg-coeur text-white',
        menthe: 'bg-tint-menthe',
        ciel: 'bg-tint-ciel',
        tendre: 'bg-tint-coeur',
      },
    },
  },
);

type BandProps = ComponentProps<'div'> & Required<VariantProps<typeof bandVariants>>;

/** Full-width coloured panel for a story on a page (gift box, birth list, newsletter…). */
export function Band({ tone, className, ...props }: BandProps) {
  return <div className={cn(bandVariants({ tone }), className)} {...props} />;
}
