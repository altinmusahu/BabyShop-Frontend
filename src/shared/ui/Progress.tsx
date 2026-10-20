import { cn } from '@/shared/lib/cn';

type ProgressBarProps = {
  /** 0 … 1, from values the API sends (18 of 29 gifts, CHF 340 of 690). */
  ratio: number;
  label: string;
  tone?: 'sapin' | 'soleil';
  className?: string;
};

/** One rounded bar: list progress, free contribution. */
export function ProgressBar({ ratio, label, tone = 'sapin', className }: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, ratio));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={cn('h-3 overflow-hidden rounded-full bg-white', className)}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-500',
          tone === 'sapin' ? 'bg-sapin' : 'bg-soleil',
        )}
        style={{ width: `${String(clamped * 100)}%` }}
      />
    </div>
  );
}

type SegmentedProgressProps = {
  /** Steps fully done. */
  done: number;
  /** All steps; the one after the done steps is "in progress". */
  total: number;
  label: string;
  className?: string;
};

/** `▬ ▬ ▬ ▭`: how far a parcel has come, one segment per tracking step. */
export function SegmentedProgress({ done, total, label, className }: SegmentedProgressProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      className={cn('flex gap-2', className)}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-2.5 flex-1 rounded-full',
            index < done ? 'bg-sapin' : index === done ? 'bg-soleil' : 'bg-white',
          )}
        />
      ))}
    </div>
  );
}
