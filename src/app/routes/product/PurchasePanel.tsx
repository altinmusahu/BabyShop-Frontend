import { useRef, useState } from 'react';
import { useTranslations } from 'use-intl';
import { useAddToCart } from '@/features/cart';
import type { ProductDetails, Variant } from '@/features/catalog';
import { FavoriteButton } from '@/features/wishlist';
import { userMessage } from '@/shared/api/errors';
import { formatChf } from '@/shared/lib/money';
import { Button, flyHeart, QuantityStepper, useToast } from '@/shared/ui';

type PurchasePanelProps = { product: ProductDetails; variant: Variant | undefined };

/**
 * Quantity, "Ajouter au panier · CHF 24.90" and the heart. On phones the same button also sits in
 * a bar fixed at the bottom of the screen.
 */
export function PurchasePanel({ product, variant }: PurchasePanelProps) {
  const t = useTranslations('productPage');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const addToCart = useAddToCart();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [quantity, setQuantity] = useState(1);
  const name = product.name ?? '';
  const soldOut = !variant || variant.available <= 0;
  // The unit price: totals are the API's job (see the cart).
  const price = variant ? formatChf(variant.price) : '';

  const add = () => {
    if (!variant) return;
    addToCart.mutate(
      { variantId: variant.id, quantity },
      {
        onSuccess: () => {
          if (buttonRef.current) void flyHeart(buttonRef.current);
          toast(t('added', { name }));
          setQuantity(1);
        },
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  const label = soldOut ? t('soldOut') : t('addWithPrice', { price });

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          max={Math.max(1, variant?.available ?? 1)}
          label={t('quantityOf', { name })}
          disabled={soldOut}
          className="rounded-full p-1 ring-2 ring-line ring-inset"
        />
        <Button
          ref={buttonRef}
          size="lg"
          className="flex-1"
          disabled={soldOut}
          loading={addToCart.isPending}
          onClick={add}
        >
          {label}
        </Button>
        <FavoriteButton productId={product.productId} productName={name} variant="outline" />
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t-2 border-line bg-papier px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="min-w-0">
          <p className="font-extrabold tabular-nums">{variant ? formatChf(variant.price) : ''}</p>
          <p className="truncate text-small text-encre/70">
            {[variant?.size, variant?.color].filter(Boolean).join(' · ')}
          </p>
        </div>
        <Button
          size="lg"
          className="flex-1"
          disabled={soldOut}
          loading={addToCart.isPending}
          onClick={add}
        >
          {soldOut ? t('soldOut') : t('add')}
        </Button>
      </div>
    </>
  );
}
