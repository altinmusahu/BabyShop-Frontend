import { cn } from '@/shared/lib/cn';

export const inputClassName = cn(
  'min-h-12 w-full min-w-0 rounded-full border-2 border-line bg-white px-5 text-body text-encre',
  'placeholder:text-encre/50 hover:border-pervenche focus-visible:border-deep',
  'disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-coeur',
);
