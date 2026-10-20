import { Accordion as RadixAccordion } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type AccordionItem = { id: string; title: ReactNode; content: ReactNode };

type AccordionProps = {
  items: readonly AccordionItem[];
  /** Items open at first. */
  defaultOpen?: string[];
  /** Heading level of the titles, so the outline of the page stays right. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
};

/** Questions and product details: hairline rows, `+` closed, `−` open. Several may be open. */
export function Accordion({
  items,
  defaultOpen = [],
  headingLevel = 'h3',
  className,
}: AccordionProps) {
  return (
    <RadixAccordion.Root type="multiple" defaultValue={defaultOpen} className={className}>
      {items.map((item) => (
        <RadixAccordion.Item key={item.id} value={item.id} className="border-b-2 border-line">
          <RadixAccordion.Header asChild>
            {headingLevel === 'h2' ? (
              <h2>
                <Trigger>{item.title}</Trigger>
              </h2>
            ) : (
              <h3>
                <Trigger>{item.title}</Trigger>
              </h3>
            )}
          </RadixAccordion.Header>
          <RadixAccordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="pb-5 text-encre/85">{item.content}</div>
          </RadixAccordion.Content>
        </RadixAccordion.Item>
      ))}
    </RadixAccordion.Root>
  );
}

function Trigger({ children }: { children: ReactNode }) {
  return (
    <RadixAccordion.Trigger
      className={cn(
        'group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-3 text-left font-display text-body font-medium sm:text-heading',
      )}
    >
      {children}
      <span aria-hidden="true" className="text-heading font-bold">
        <span className="group-data-[state=open]:hidden">+</span>
        <span className="hidden group-data-[state=open]:inline">−</span>
      </span>
    </RadixAccordion.Trigger>
  );
}
