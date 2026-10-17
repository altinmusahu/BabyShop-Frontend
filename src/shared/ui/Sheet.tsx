import { Dialog as RadixDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { Overlay, PanelHeader } from './Dialog';

export const Sheet = RadixDialog.Root;
export const SheetTrigger = RadixDialog.Trigger;

type SheetContentProps = {
  title: string;
  description?: string;
  children: ReactNode;
  /** Sticky area at the bottom, e.g. the cart total and checkout button. */
  footer?: ReactNode;
  className?: string;
};

/** Side panel from the right (the cart on phones). */
export function SheetContent({
  title,
  description,
  children,
  footer,
  className,
}: SheetContentProps) {
  return (
    <RadixDialog.Portal>
      <Overlay />
      <RadixDialog.Content
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-[430px] animate-sheet-in flex-col gap-4 rounded-l-card bg-papier p-5 sm:p-6',
          'pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]',
          className,
        )}
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        <PanelHeader title={title} description={description} />
        <div className="-mx-1 flex-1 overflow-y-auto px-1">{children}</div>
        {footer && <div className="border-t-2 border-dashed border-line pt-4">{footer}</div>}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
