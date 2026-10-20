import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { tintClass, type Tint } from '@/shared/lib/tint';
import { Heart } from './motifs/Heart';

type CalloutProps = {
  children: ReactNode;
  tint?: Tint;
  /** The heart on the left, for tips and good news. */
  withHeart?: boolean;
  role?: 'status' | 'alert';
  className?: string;
};

/** A short message on a tint: "Le conseil de l'équipe…", "Bonne nouvelle…", an error. */
export function Callout({
  children,
  tint = 'coeur',
  withHeart = true,
  role,
  className,
}: CalloutProps) {
  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-card px-5 py-4 font-bold',
        tintClass[tint],
        className,
      )}
    >
      {withHeart && <Heart className="mt-0.5 text-[1.5rem]" />}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
