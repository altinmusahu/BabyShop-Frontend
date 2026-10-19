import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { Heart } from './motifs/Heart';

type SectionHeadingProps = {
  /** id for `aria-labelledby` on the section. */
  id: string;
  eyebrow: string;
  title: ReactNode;
  /** Eyebrow colour: Cœur (default) or Deep. */
  tone?: 'coeur' | 'deep';
  withHeart?: boolean;
  /** Filters or a link shown on the right on wide screens. */
  aside?: ReactNode;
  className?: string;
};

/** Eyebrow + Fredoka title at the top of a section. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  tone = 'coeur',
  withHeart = false,
  aside,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="flex flex-col gap-2">
        <p
          className={cn(
            'inline-flex items-center gap-2 eyebrow',
            tone === 'coeur' ? 'text-coeur' : 'text-deep',
          )}
        >
          {withHeart && <Heart />}
          {eyebrow}
        </p>
        <h2 id={id} className="text-title">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
