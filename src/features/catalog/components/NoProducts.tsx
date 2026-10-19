import { useTranslations } from 'use-intl';
import { Button, Sun } from '@/shared/ui';

/** Empty state of a filtered grid, with the way back to everything. */
export function NoProducts({ onReset }: { onReset: () => void }) {
  const t = useTranslations('catalog');

  return (
    <div className="relative flex flex-col items-center gap-4 overflow-hidden rounded-card bg-tint-soleil px-6 py-12 text-center">
      <Sun className="w-20" />
      <h3 className="text-heading">{t('emptyTitle')}</h3>
      <p>{t('emptyBody')}</p>
      <Button variant="ghost" onClick={onReset}>
        {t('showAll')}
      </Button>
    </div>
  );
}
