import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type ChoiceCardProps = Omit<ComponentProps<'input'>, 'type' | 'title'> & {
  type?: 'radio' | 'checkbox';
  title: ReactNode;
  description?: ReactNode;
  /** Right side: a price, "Offerte", a payment logo. */
  aside?: ReactNode;
  /** Shown under the card when it is selected (e.g. how TWINT works). */
  details?: ReactNode;
  /** Smaller title and padding, for short options side by side. */
  compact?: boolean;
  className?: string;
};

/**
 * One option of a choice (delivery mode, payment, "J'attends un bébé"): a native radio or
 * checkbox inside a bordered card. Selected: Deep ring and a lilac wash.
 */
export function ChoiceCard({
  type = 'radio',
  title,
  description,
  aside,
  details,
  compact = false,
  className,
  ...props
}: ChoiceCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-card bg-white ring-2 ring-line transition-colors ring-inset',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        'hover:ring-pervenche has-checked:bg-lilas has-checked:ring-3 has-checked:ring-deep',
        'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-deep has-disabled:cursor-not-allowed has-disabled:opacity-50',
        className,
      )}
    >
      <label className="flex cursor-pointer items-center gap-4">
        <input
          type={type}
          className="size-5 shrink-0 cursor-pointer accent-deep focus-visible:outline-none"
          {...props}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            className={cn(
              'font-display font-semibold',
              compact ? 'text-ui' : 'text-body sm:text-heading',
            )}
          >
            {title}
          </span>
          {description && <span className="text-ui text-encre/75">{description}</span>}
        </span>
        {aside && <span className="shrink-0 text-right">{aside}</span>}
      </label>
      {/* Outside the label: details may hold their own fields (gift card code). */}
      {details && props.checked && (
        <div className="rounded-age bg-white px-4 py-3 text-ui">{details}</div>
      )}
    </div>
  );
}
