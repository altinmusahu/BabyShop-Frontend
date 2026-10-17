import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-6 flex-col gap-6 border-t-2 border-dashed border-line py-12"
    >
      <h2 id={`${id}-title`} className="text-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Demo({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="eyebrow text-deep">{label}</p>
      <div className={cn('flex flex-wrap items-center gap-4', className)}>{children}</div>
    </div>
  );
}
