import { useTranslations } from 'use-intl';
import { ArrowIcon, Heart, ReturnIcon } from '@/shared/ui';

/** Delivery cut-off, free returns and gift wrap, on Menthe. */
export function ProductPerks() {
  const t = useTranslations('product');

  return (
    <ul className="flex flex-col gap-2 rounded-card bg-tint-menthe px-5 py-4 text-ui font-bold">
      <li className="flex items-center gap-2.5">
        <ArrowIcon className="size-4" />
        {t('perkDelivery')}
      </li>
      <li className="flex items-center gap-2.5">
        <ReturnIcon className="size-4" />
        {t('perkReturns')}
      </li>
      <li className="flex items-center gap-2.5">
        <Heart className="text-encre" />
        {t('perkGiftWrap')}
      </li>
    </ul>
  );
}
