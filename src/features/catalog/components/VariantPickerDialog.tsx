import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { ageTone } from '@/shared/lib/sizes';
import { AgeCard, Dialog, DialogContent, ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '../api/queries';
import type { Variant } from '../api/schemas';
import { colorsOf, sizesIn } from '../lib/variants';
import { ColorPicker } from './product/VariantPickers';

type VariantPickerDialogProps = {
  productId: string;
  productName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (variantId: string) => void;
};

/** "Quelle taille ?" — colour first when there are several, then age and size cards. */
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
          <Choices variants={product.data.variants} productName={productName} onPick={onPick} />
        )}
      </DialogContent>
    </Dialog>
  );
}

type ChoicesProps = {
  variants: Variant[];
  productName: string;
  onPick: (variantId: string) => void;
};

function Choices({ variants, productName, onPick }: ChoicesProps) {
  const t = useTranslations('catalog');
  const { data: ageRanges = [] } = useQuery(catalogQueries.ageRanges());
  const colors = colorsOf(variants);
  const [swatch, setSwatch] = useState(colors[0]?.swatch ?? null);

  return (
    <div className="flex flex-col gap-5">
      <ColorPicker colors={colors} value={swatch} onChange={setSwatch} />
      <div className="grid grid-cols-2 gap-3">
        {sizesIn(variants, swatch).map((variant) => {
          const range = ageRanges.find((candidate) => candidate.id === variant.ageRangeId);
          const soldOut = variant.available <= 0;
          const label = variant.ageHint ?? range?.label ?? variant.size ?? productName;
          const size = variant.ageHint || range ? variant.size : null;
          return (
            <AgeCard
              key={variant.id}
              ageLabel={label}
              sizeLabel={size}
              tone={ageTone(range?.minMonths ?? 0)}
              disabled={soldOut}
              aria-label={soldOut ? t('soldOut', { size: `${label} ${size ?? ''}` }) : undefined}
              className="min-h-24 [&>span:first-child]:text-heading"
              onClick={() => {
                onPick(variant.id);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
