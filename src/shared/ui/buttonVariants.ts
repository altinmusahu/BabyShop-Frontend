import { cva } from 'class-variance-authority';

/**
 * Chunky buttons: a 4px solid bottom edge in the darker shade (`--edge`). Hover lifts 1px; press
 * moves down 3px and shrinks the edge to 1px. Use `buttonVariants` to style a link as a button.
 */
export const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap',
    'shadow-[0_4px_0_var(--edge)] transition-[translate,box-shadow] duration-150 ease-out',
    'hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--edge)]',
    'disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-deep text-white [--edge:var(--color-deep-edge)]',
        secondary: 'bg-soleil text-encre [--edge:var(--color-soleil-edge)]',
        ghost:
          'bg-transparent text-encre shadow-none ring-2 ring-encre ring-inset hover:bg-tint-soleil active:shadow-none',
        icon: 'size-11 bg-deep p-0 text-white [--edge:var(--color-deep-edge)]',
      },
      size: {
        md: 'min-h-12 px-6 text-ui',
        lg: 'min-h-14 px-8 text-body',
      },
    },
    compoundVariants: [{ variant: 'icon', className: 'min-h-11 px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
