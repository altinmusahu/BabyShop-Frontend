import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { tintClass, type Tint } from '@/shared/lib/tint';
import { Heart } from './motifs/Heart';

type EmptyStateProps = {
  title: string;
  body?: ReactNode;
  /** Buttons or links to move on. */
  action?: ReactNode;
  /** An illustration path, or the heart when left out. */
  illustration?: string;
  tint?: Tint;
  /** `h2` when the empty state is the page's main content below an `h1`. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
};

/** Nothing to show yet (no orders, no favourites, no results), said kindly with a way forward. */
export function EmptyState({
  title,
  body,
  action,
  illustration,
  tint = 'soleil',
  headingLevel = 'h2',
  className,
}: EmptyStateProps) {
  const Heading = headingLevel;

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-4 rounded-card px-6 py-12 text-center',
        tintClass[tint],
        className,
      )}
    >
      {illustration ? (
        <img src={illustration} alt="" className="h-24 w-auto sticker" />
      ) : (
        <Heart className="text-[4rem]" />
      )}
      <Heading className="text-heading">{title}</Heading>
      {body && <div className="max-w-[34em]">{body}</div>}
      {action && <div className="flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
