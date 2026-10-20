import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { ColorSwatch, isSwatch } from '@/shared/ui';
import type { Variant } from '@/features/catalog/api/schemas';
import type { ColorOption } from '@/features/catalog/lib/variants';

type ColorPickerProps = {
  colors: readonly ColorOption[];
  value: string | null;
  onChange: (swatch: string) => void;
};

/** "COULEUR : Lait & cœur" and the swatches. Hidden when there is only one colour. */
export function ColorPicker({ colors, value, onChange }: ColorPickerProps) {
  const t = useTranslations('product');
  if (colors.length < 2) return null;
  const current = colors.find((color) => color.swatch === value);

  return (
    <fieldset className="flex flex-col gap-3 border-0 p-0">
      <legend className="mb-3 eyebrow">
        {t('color')} <span className="font-bold tracking-normal normal-case">{current?.label}</span>
      </legend>
      <div className="flex flex-wrap gap-3">
        {colors.flatMap((color) =>
          isSwatch(color.swatch)
            ? [
                <ColorSwatch
                  key={color.swatch}
                  swatch={color.swatch}
                  label={color.label}
                  selected={color.swatch === value}
                  size="lg"
                  onClick={() => {
                    onChange(color.swatch);
                  }}
                />,
              ]
            : [],
        )}
      </div>
    </fieldset>
  );
}

type SizePickerProps = {
  sizes: readonly Variant[];
  value: string | null;
  onChange: (size: string) => void;
};

/** Size with the age it fits underneath (`50/56 · 0–1 mois`); sold-out sizes are struck through. */
export function SizePicker({ sizes, value, onChange }: SizePickerProps) {
  const t = useTranslations('product');
  const locale = useLocale();
  if (sizes.length < 2 && !sizes[0]?.size) return null;

  return (
    <fieldset className="flex flex-col gap-3 border-0 p-0">
      <div className="flex items-baseline justify-between gap-4">
        <legend className="eyebrow">{t('size')}</legend>
        <Link to={paths.sizeGuide(locale)} className="link text-small">
          {t('sizeGuide')}
        </Link>
      </div>
      <div className="flex flex-wrap gap-2">
        {sizes.map((variant) => {
          const soldOut = variant.available <= 0;
          const selected = variant.size === value;
          return (
            <button
              key={variant.id}
              type="button"
              aria-pressed={selected}
              disabled={soldOut}
              aria-label={soldOut ? t('sizeSoldOut', { size: variant.size ?? '' }) : undefined}
              onClick={() => {
                if (variant.size) onChange(variant.size);
              }}
              className={cn(
                'flex min-h-14 min-w-[4.75rem] cursor-pointer flex-col items-center justify-center rounded-age px-3 py-1.5 ring-2 ring-line transition-colors ring-inset',
                selected ? 'bg-encre text-white ring-encre' : 'bg-white hover:ring-pervenche',
                soldOut && 'cursor-not-allowed text-encre/40 line-through',
              )}
            >
              <span className="text-ui font-extrabold tabular-nums">{variant.size}</span>
              {variant.ageHint && (
                <span className="text-small leading-tight">{variant.ageHint}</span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
