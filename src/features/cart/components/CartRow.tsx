import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { paths } from '@/shared/i18n/paths';
import { productTint, tintClass } from '@/shared/lib/tint';
import { cn } from '@/shared/lib/cn';
import { Heart, Price, QuantityStepper, useToast } from '@/shared/ui';
import { useChangeQuantity, useRemoveLine } from '../api/mutations';
import type { CartLine } from '../api/schemas';

type CartRowProps = {
  cartId: string;
  line: CartLine;
  /** "Mettre en favori" (wishlist feature), supplied by the page. */
  favorite?: ReactNode;
};

/** A cart page line: picture, name, colour · size (age), stock, quantity and line total. */
export function CartRow({ cartId, line, favorite }: CartRowProps) {
  const t = useTranslations('cart');
  const tErrors = useTranslations('errors');
  const locale = useLocale();
  const toast = useToast();
  const changeQuantity = useChangeQuantity();
  const removeLine = useRemoveLine();
  const name = line.productName ?? '';
  const onError = (error: unknown) => {
    toast(userMessage(error, tErrors));
  };
  const size = line.size
    ? line.ageHint
      ? t('sizeWithAge', { size: line.size, age: line.ageHint })
      : t('size', { size: line.size })
    : null;
  const details = [line.color, size].filter(Boolean).join(' · ');

  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 border-b-2 border-dashed border-line py-5 sm:grid-cols-[7.5rem_1fr_auto]">
      <span
        className={cn(
          'grid aspect-square place-items-center rounded-card',
          tintClass[productTint(line.productId)],
        )}
      >
        {line.imageUrl ? (
          <img src={line.imageUrl} alt="" className="size-3/4 object-contain sticker" />
        ) : (
          <Heart className="text-[2rem]" />
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-body font-medium sm:text-heading">
          {line.productSlug ? (
            <Link to={paths.product(locale, line.productSlug)} className="hover:text-deep">
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        {details && <p className="text-ui text-encre/75">{details}</p>}
        <p className="flex items-center gap-1.5 text-small font-bold text-sapin">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-sapin" />
          {t('inStockShipsTomorrow')}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-small">
          {favorite}
          <button
            type="button"
            className="link text-encre/70"
            onClick={() => {
              removeLine.mutate({ cartId, line }, { onError });
            }}
          >
            {t('delete')}
            <span className="sr-only"> {name}</span>
          </button>
        </div>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end sm:justify-start">
        <Price amount={line.lineTotal} className="order-2 text-body sm:order-none" />
        <QuantityStepper
          value={line.quantity}
          max={line.available ?? 99}
          label={t('quantityOf', { name })}
          onChange={(quantity) => {
            changeQuantity.mutate({ cartId, line, quantity }, { onError });
          }}
        />
      </div>
    </li>
  );
}
