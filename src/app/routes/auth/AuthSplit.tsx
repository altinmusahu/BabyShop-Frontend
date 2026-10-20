import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { tintClass, type Tint } from '@/shared/lib/tint';
import { Container } from '@/shared/ui';

type AuthSplitProps = {
  tint: Tint;
  illustration: string;
  asideTitle: string;
  aside: ReactNode;
  children: ReactNode;
  /** The illustration and text centred (sign-in) or at the bottom left (sign-up). */
  align?: 'center' | 'start';
};

/** Sign-in and sign-up frame: a tinted half with a sticker, the form on white. */
export function AuthSplit({
  tint,
  illustration,
  asideTitle,
  aside,
  children,
  align = 'center',
}: AuthSplitProps) {
  return (
    <Container className="py-8 sm:py-12">
      <div className="grid overflow-hidden rounded-card ring-2 ring-line ring-inset md:grid-cols-[1fr_1.1fr]">
        <div
          className={cn(
            'flex flex-col gap-4 p-8 sm:p-12',
            tintClass[tint],
            align === 'center' ? 'items-center justify-center text-center' : 'justify-end',
          )}
        >
          <img src={illustration} alt="" className="w-32 sticker sm:w-40" />
          <h2 className="text-title">{asideTitle}</h2>
          {aside}
        </div>
        <div className="bg-white p-6 sm:p-12">{children}</div>
      </div>
    </Container>
  );
}
