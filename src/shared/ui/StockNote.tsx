import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { Heart } from './motifs/Heart';

const LOW_STOCK = 3;

type StockNoteProps = {
  /** Units available for sale, as the API reports them. */
  available: number;
  className?: string;
};

/** "Plus que 3" at 3 or fewer, "Bientôt de retour" at 0, nothing otherwise. */
export function StockNote({ available, className }: StockNoteProps) {
  const t = useTranslations('product');
  if (available > LOW_STOCK) return null;

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-small font-bold', className)}>
      <Heart />
      {available <= 0 ? t('backSoon') : t('fewLeft', { count: available })}
    </span>
  );
}
