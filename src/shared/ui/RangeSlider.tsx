import { Slider as RadixSlider } from 'radix-ui';
import { formatChf } from '@/shared/lib/money';

type RangeSliderProps = {
  /** Names the slider for screen readers ("Prix maximum"). */
  label: string;
  min: number;
  max: number;
  value: number;
  step?: number;
  /** Called when the customer lets go, so the URL does not change on every pixel. */
  onCommit: (value: number) => void;
  onChange?: (value: number) => void;
};

/** Maximum price: `CHF 10 ────●── CHF 90`. */
export function RangeSlider({
  label,
  min,
  max,
  value,
  step = 5,
  onCommit,
  onChange,
}: RangeSliderProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-small font-extrabold tabular-nums">
        <span>{formatChf(min).replace('.00', '')}</span>
        <span>{formatChf(max).replace('.00', '')}</span>
      </div>
      <RadixSlider.Root
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next]) => {
          if (next !== undefined) onChange?.(next);
        }}
        onValueCommit={([next]) => {
          if (next !== undefined) onCommit(next);
        }}
        className="relative flex h-11 w-full touch-none items-center select-none"
      >
        <RadixSlider.Track className="relative h-2 grow rounded-full bg-line">
          <RadixSlider.Range className="absolute h-full rounded-full bg-deep" />
        </RadixSlider.Track>
        <RadixSlider.Thumb
          aria-label={label}
          aria-valuetext={formatChf(value)}
          className="block size-6 cursor-grab rounded-full border-4 border-deep bg-white"
        />
      </RadixSlider.Root>
    </div>
  );
}
