import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/** One group of filters with its legend ("Âge", "Taille"…). */
export function FilterSection({
  legend,
  children,
  className,
}: {
  legend: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn('flex flex-col gap-2 border-0 p-0', className)}>
      <legend className="mb-2 font-display text-body font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}
