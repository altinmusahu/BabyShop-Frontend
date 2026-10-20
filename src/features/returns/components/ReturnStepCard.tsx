import type { ReactNode } from 'react';
import { Card } from '@/shared/ui';

/** A numbered step of the return form ("1 Quels articles ?"). */
export function ReturnStepCard({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <fieldset className="flex flex-col gap-4 border-0 p-0">
        <legend className="mb-4 flex items-center gap-3 font-display text-heading font-medium">
          <span
            aria-hidden="true"
            className="grid size-10 place-items-center rounded-full bg-deep text-ui font-extrabold text-white"
          >
            {number}
          </span>
          {title}
        </legend>
        {children}
      </fieldset>
    </Card>
  );
}
