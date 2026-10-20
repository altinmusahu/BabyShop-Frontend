import { cn } from '@/shared/lib/cn';
import { initial } from '@/shared/lib/orders';

type AvatarProps = { firstName: string; size?: 'sm' | 'md' | 'lg'; className?: string };

const sizeClass = { sm: 'size-9 text-ui', md: 'size-14 text-heading', lg: 'size-20 text-title' };

/** The customer's initial on Menthe. Decorative: the name is always written next to it. */
export function Avatar({ firstName, size = 'md', className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-menthe font-display font-semibold',
        sizeClass[size],
        className,
      )}
    >
      {initial(firstName)}
    </span>
  );
}
