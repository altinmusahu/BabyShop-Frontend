import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

type ChipProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
  selected: boolean;
};

/** Filter pill. Selected: Encre fill, white text. Unselected: white with a hairline border. */
export function Chip({ selected, className, type = 'button', ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-ui font-bold transition-colors',
        selected
          ? 'bg-encre text-white'
          : 'bg-white text-encre ring-2 ring-line ring-inset hover:ring-pervenche',
        className,
      )}
      {...props}
    />
  );
}
