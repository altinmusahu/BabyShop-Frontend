import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type PageHeadingProps = {
  title: ReactNode;
  eyebrow?: string;
  lead?: ReactNode;
  /** Buttons or a status on the right. */
  aside?: ReactNode;
  className?: string;
};

/** Eyebrow in Cœur, the page's `h1`, and a lead: the top of most content pages. */
export function PageHeading({ title, eyebrow, lead, aside, className }: PageHeadingProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-x-8 gap-y-4', className)}>
      <div className="flex max-w-[46rem] flex-col gap-3">
        {eyebrow && <p className="eyebrow text-coeur">{eyebrow}</p>}
        <h1 className="text-title">{title}</h1>
        {lead && (
          <div className="text-body text-encre/80 sm:text-heading sm:font-normal">{lead}</div>
        )}
      </div>
      {aside}
    </div>
  );
}
