import { Link } from 'react-router';
import { ArrowIcon, Button } from '@/shared/ui';

type StepFooterProps = { backHref: string; backLabel: string; submitLabel: string };

/** "← Retour" on the left, the step's submit button on the right. */
export function StepFooter({ backHref, backLabel, submitLabel }: StepFooterProps) {
  return (
    <div className="flex flex-wrap-reverse items-center justify-between gap-4">
      <Link to={backHref} className="inline-flex link items-center gap-1.5">
        <ArrowIcon direction="left" />
        {backLabel}
      </Link>
      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </div>
  );
}
