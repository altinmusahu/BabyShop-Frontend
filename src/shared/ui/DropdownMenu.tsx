import { DropdownMenu as RadixDropdownMenu } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

export const DropdownMenuTrigger = RadixDropdownMenu.Trigger;

/** Not modal: the page keeps its scrollbar, so the layout does not shift when the menu opens. */
export function DropdownMenu(props: ComponentProps<typeof RadixDropdownMenu.Root>) {
  return <RadixDropdownMenu.Root modal={false} {...props} />;
}

export function DropdownMenuContent({
  className,
  ...props
}: ComponentProps<typeof RadixDropdownMenu.Content>) {
  return (
    <RadixDropdownMenu.Portal>
      <RadixDropdownMenu.Content
        align="end"
        sideOffset={6}
        className={cn(
          'z-50 min-w-40 rounded-card border-2 border-line bg-white p-1.5 text-encre',
          className,
        )}
        {...props}
      />
    </RadixDropdownMenu.Portal>
  );
}

/** Pass `asChild` with a link inside when the item navigates. */
export function DropdownMenuItem({
  className,
  ...props
}: ComponentProps<typeof RadixDropdownMenu.Item>) {
  return (
    <RadixDropdownMenu.Item
      className={cn(
        'flex min-h-11 cursor-pointer items-center rounded-full px-4 text-ui font-bold outline-none select-none data-[highlighted]:bg-tint-soleil',
        className,
      )}
      {...props}
    />
  );
}
