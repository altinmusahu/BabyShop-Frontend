import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Names what is counted for screen readers, e.g. the product name. */
  label: string;
  disabled?: boolean;
  className?: string;
};

const stepClass =
  'grid size-11 cursor-pointer place-items-center rounded-full bg-tint-ciel text-heading font-extrabold transition-colors hover:bg-ciel disabled:cursor-not-allowed disabled:opacity-40';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
  disabled = false,
  className,
}: QuantityStepperProps) {
  const t = useTranslations('quantity');

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex items-center gap-2', className)}
    >
      <button
        type="button"
        className={stepClass}
        aria-label={t('decrease')}
        disabled={disabled || value <= min}
        onClick={() => {
          onChange(value - 1);
        }}
      >
        <span aria-hidden="true">−</span>
      </button>
      <output
        aria-live="polite"
        className="min-w-6 text-center text-body font-extrabold tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        className={stepClass}
        aria-label={t('increase')}
        disabled={disabled || value >= max}
        onClick={() => {
          onChange(value + 1);
        }}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
