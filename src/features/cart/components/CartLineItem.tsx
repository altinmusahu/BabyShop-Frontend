import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Heart, Price, QuantityStepper, useToast } from '@/shared/ui';
import { useChangeQuantity, useRemoveLine } from '../api/mutations';
import type { CartLine } from '../api/schemas';

type CartLineItemProps = { cartId: string; line: CartLine };

export function CartLineItem({ cartId, line }: CartLineItemProps) {
  const t = useTranslations('cart');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const changeQuantity = useChangeQuantity();
  const removeLine = useRemoveLine();
  const name = line.productName ?? '';
  const onError = (error: unknown) => {
    toast(userMessage(error, tErrors));
  };

  return (
    <li className="grid grid-cols-[4rem_1fr] gap-3 rounded-card border-2 border-line bg-white p-2.5">
      <span className="grid size-16 place-items-center rounded-age bg-tint-peche">
        {line.imageUrl ? (
          <img src={line.imageUrl} alt="" className="size-12 object-contain" />
        ) : (
          <Heart className="text-[1.5rem] text-peche" />
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-ui leading-tight font-bold">{name}</p>
            {line.size && <p className="text-small">{t('size', { size: line.size })}</p>}
          </div>
          <Price amount={line.lineTotal} className="text-ui" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <QuantityStepper
            value={line.quantity}
            label={t('quantityOf', { name })}
            onChange={(quantity) => {
              changeQuantity.mutate({ cartId, line, quantity }, { onError });
            }}
          />
          <button
            type="button"
            onClick={() => {
              removeLine.mutate({ cartId, line }, { onError });
            }}
            className="min-h-11 cursor-pointer px-2 text-small font-bold text-deep underline-offset-4 hover:underline"
          >
            {t('remove')}
            <span className="sr-only"> {name}</span>
          </button>
        </div>
      </div>
    </li>
  );
}
