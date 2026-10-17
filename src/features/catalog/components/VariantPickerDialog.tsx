import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { ageTone } from '@/shared/lib/sizes';
import { AgeCard, Dialog, DialogContent, ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '../api/queries';

type VariantPickerDialogProps = {
  productId: string;
  productName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (variantId: string) => void;
};

/** "Quelle taille ?" — age and size cards; sold-out sizes stay visible but struck. */
export function VariantPickerDialog({
  productId,
  productName,
  open,
  onOpenChange,
  onPick,
}: VariantPickerDialogProps) {
  const t = useTranslations('catalog');
  const locale = useLocale();
  const product = useQuery({ ...catalogQueries.product(productId, locale), enabled: open });
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('chooseSize', { name: productName })}>
        {product.isError ? (
          <ErrorNotice
            error={product.error}
            onRetry={() => {
              void product.refetch();
            }}
          />
        ) : product.isPending ? (
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-28 rounded-age" />
            <Skeleton className="h-28 rounded-age" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {product.data.variants
              .filter((variant) => variant.isActive)
              .toSorted((a, b) => a.sortOrder - b.sortOrder)
              .map((variant) => {
                const range = ageRanges.find((candidate) => candidate.id === variant.ageRangeId);
                const soldOut = variant.available <= 0;
                const label = range?.label ?? variant.size ?? productName;
                const size = range ? variant.size : null;
                return (
                  <AgeCard
                    key={variant.id}
                    ageLabel={label}
                    sizeLabel={size}
                    tone={ageTone(range?.minMonths ?? 0)}
                    disabled={soldOut}
                    aria-label={
                      soldOut ? t('soldOut', { size: `${label} ${size ?? ''}` }) : undefined
                    }
                    onClick={() => {
                      onPick(variant.id);
                    }}
                  />
                );
              })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
