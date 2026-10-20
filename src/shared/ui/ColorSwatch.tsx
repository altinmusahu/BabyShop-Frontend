import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import type { Swatch } from './swatches';

const swatchClass: Record<Swatch, string> = {
  blanc: 'bg-white',
  peche: 'bg-peche',
  menthe: 'bg-menthe',
  ciel: 'bg-ciel',
  pervenche: 'bg-pervenche',
  soleil: 'bg-soleil',
  coeur: 'bg-coeur',
};

type ColorSwatchProps = Omit<ComponentProps<'button'>, 'aria-pressed'> & {
  swatch: Swatch;
  /** Colour name for screen readers ("Lait & cœur"). */
  label: string;
  selected: boolean;
  size?: 'md' | 'lg';
};

/** Round colour button; selected: an Encre ring with a gap. */
export function ColorSwatch({
  swatch,
  label,
  selected,
  size = 'md',
  className,
  type = 'button',
  ...props
}: ColorSwatchProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      className={cn(
        'grid shrink-0 cursor-pointer place-items-center rounded-full ring-2 ring-line transition-transform hover:scale-105',
        size === 'md' ? 'size-11' : 'size-12',
        selected && 'ring-3 ring-encre ring-offset-3 ring-offset-papier',
        className,
      )}
      {...props}
    >
      <span className={cn('size-[calc(100%-6px)] rounded-full', swatchClass[swatch])} />
    </button>
  );
}
