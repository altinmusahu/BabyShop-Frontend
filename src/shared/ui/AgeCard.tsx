import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import type { AgeTone } from '@/shared/lib/sizes';

const toneClass: Record<AgeTone, string> = {
  soleil: 'bg-tint-soleil',
  menthe: 'bg-tint-menthe',
  peche: 'bg-tint-peche',
  ciel: 'bg-tint-ciel',
};

type AgeCardProps = Omit<ComponentProps<'button'>, 'aria-pressed' | 'children'> & {
  /** Age range from the API, e.g. `0–3 mois`. */
  ageLabel: string;
  /** Swiss/EU sizes from the API, e.g. `50/56 · 62`. */
  sizeLabel?: string | null;
  tone: AgeTone;
  /** Set when the card is a filter toggle; leave out when it is a plain choice. */
  selected?: boolean;
  illustration?: ReactNode;
};

/** Shop-by-age filter toggle: Fredoka age range large, sizes underneath, tinted by age. */
export function AgeCard({
  ageLabel,
  sizeLabel,
  tone,
  selected,
  illustration,
  className,
  type = 'button',
  ...props
}: AgeCardProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'relative grid min-h-28 cursor-pointer grid-cols-[1fr_auto] items-end gap-x-3 gap-y-1 rounded-age p-4 text-left sm:p-5',
        'transition-transform duration-200 ease-bounce enabled:hover:-translate-y-1',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:*:line-through',
        toneClass[tone],
        selected && 'ring-3 ring-encre ring-inset',
        className,
      )}
      {...props}
    >
      <span className="font-display text-title leading-none font-semibold">{ageLabel}</span>
      {illustration && (
        <span className="row-span-2 size-12 sm:size-16" aria-hidden="true">
          {illustration}
        </span>
      )}
      {/* The space keeps "0–3 mois 50/56" apart for screen readers; grid layout ignores it. */}
      {sizeLabel && ' '}
      {sizeLabel && <span className="col-start-1 text-ui font-bold tabular-nums">{sizeLabel}</span>}
      {selected && <CheckMark />}
    </button>
  );
}

function CheckMark() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-3 right-3 grid size-7 place-items-center rounded-full bg-encre text-white"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
      >
        <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
