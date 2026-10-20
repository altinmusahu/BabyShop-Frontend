import { cn } from '@/shared/lib/cn';
import { CheckIcon } from './icons';
import type { StepState } from './StepPills';

export type TimelineStep = { id: string; title: string; detail?: string | null; state: StepState };

const dotClass: Record<StepState, string> = {
  done: 'bg-menthe',
  current: 'bg-soleil ring-6 ring-tint-soleil',
  todo: 'bg-line',
};

function Dot({ state, index }: { state: StepState; index: number }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-full text-ui font-extrabold',
        dotClass[state],
      )}
    >
      {state === 'done' ? <CheckIcon className="size-5" /> : index + 1}
    </span>
  );
}

/** Steps listed top to bottom (order and parcel progress), each with its date or place. */
export function Timeline({
  steps,
  className,
}: {
  steps: readonly TimelineStep[];
  className?: string;
}) {
  return (
    <ol className={cn('flex flex-col gap-5', className)}>
      {steps.map((step, index) => (
        <li
          key={step.id}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="flex items-center gap-4"
        >
          <Dot state={step.state} index={index} />
          <span className="flex flex-col">
            <span className="font-display text-body font-medium sm:text-heading">{step.title}</span>
            {step.detail && (
              <span className="text-ui font-bold text-encre/65 tabular-nums">{step.detail}</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The same steps side by side, centred under each other (tracking card, shipping e-mail). */
export function StepTrack({
  steps,
  className,
}: {
  steps: readonly TimelineStep[];
  className?: string;
}) {
  return (
    <ol
      className={cn('grid gap-4', className)}
      style={{ gridTemplateColumns: `repeat(${String(steps.length)}, minmax(0, 1fr))` }}
    >
      {steps.map((step, index) => (
        <li
          key={step.id}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="flex flex-col items-center gap-2 text-center"
        >
          <Dot state={step.state} index={index} />
          <span className="text-small font-extrabold sm:text-ui">{step.title}</span>
          {step.detail && (
            <span className="text-small font-bold text-encre/65 tabular-nums">{step.detail}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
