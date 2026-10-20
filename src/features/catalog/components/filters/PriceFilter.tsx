import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { RangeSlider } from '@/shared/ui';

type PriceFilterProps = {
  min: number;
  max: number;
  value: number | null;
  onCommit: (maxPrice: number) => void;
};

/**
 * Maximum price. The thumb moves freely while dragging; the URL changes on release. The parent
 * remounts it (key) when the URL value changes, so the local position never goes stale.
 */
export function PriceFilter({ min, max, value, onCommit }: PriceFilterProps) {
  const t = useTranslations('catalog');
  const [position, setPosition] = useState(value ?? max);

  return (
    <RangeSlider
      label={t('maxPrice')}
      min={min}
      max={max}
      value={position}
      onChange={setPosition}
      onCommit={onCommit}
    />
  );
}
