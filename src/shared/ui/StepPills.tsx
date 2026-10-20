import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';
import { CheckIcon } from './icons';

export type StepState = 'done' | 'current' | 'todo';
type Step = { label: string; state: StepState; href?: string | undefined };

type StepPillsProps = {
  /** Names the list for screen readers ("Étapes de la commande"). */
  label: string;
  steps: readonly Step[];
  className?: string;
};

/** `✓ Panier · 2 Coordonnées · 3 Livraison`: done steps are links back, the current one is ringed. */
export function StepPills({ label, steps, className }: StepPillsProps) {
  return (
    <nav aria-label={label} className={cn('overflow-x-auto', className)}>
      <ol className="flex w-max gap-2.5 py-1">
        {steps.map((step, index) => {
          const content = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-7 place-items-center rounded-full text-small font-extrabold',
                  step.state === 'done' && 'bg-menthe text-encre',
                  step.state === 'current' && 'bg-deep text-white',
                  step.state === 'todo' && 'bg-line text-encre',
                )}
              >
                {step.state === 'done' ? <CheckIcon className="size-4" /> : index + 1}
              </span>
              {step.label}
            </>
          );
          const pill = cn(
            'flex min-h-11 items-center gap-2.5 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-ui font-extrabold ring-2 ring-line ring-inset',
            step.state === 'current' && 'ring-3 ring-deep',
            step.state === 'todo' && 'text-encre/60',
          );
          return (
            <li key={step.label}>
              {step.state === 'done' && step.href ? (
                <Link to={step.href} className={cn(pill, 'hover:ring-pervenche')}>
                  {content}
                </Link>
              ) : (
                <span aria-current={step.state === 'current' ? 'step' : undefined} className={pill}>
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
