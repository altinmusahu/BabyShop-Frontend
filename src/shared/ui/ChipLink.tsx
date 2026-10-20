import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';

type ChipLinkProps = ComponentProps<typeof Link> & {
  /** The page or filter this chip stands for is the one on screen. */
  current: boolean;
  size?: 'md' | 'sm';
};

/** A filter pill that is a link (tabs, topics, sub-categories): the URL keeps the choice. */
export function ChipLink({ current, size = 'md', className, ...props }: ChipLinkProps) {
  return (
    <Link
      aria-current={current ? 'page' : undefined}
      className={cn(
        'inline-flex shrink-0 items-center gap-2 rounded-full font-bold whitespace-nowrap transition-colors',
        size === 'md' ? 'min-h-11 px-5 text-ui' : 'min-h-10 px-4 text-small',
        current
          ? 'bg-encre text-white'
          : 'bg-white text-encre ring-2 ring-line ring-inset hover:ring-pervenche',
        className,
      )}
      {...props}
    />
  );
}
