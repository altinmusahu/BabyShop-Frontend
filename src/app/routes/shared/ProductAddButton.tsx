import { useRef, useState } from 'react';
import { useTranslations } from 'use-intl';
import { useAddToCart } from '@/features/cart';
import { VariantPickerDialog, type ProductSummary } from '@/features/catalog';
import { userMessage } from '@/shared/api/errors';
import { Button, flyHeart, PlusIcon, useToast } from '@/shared/ui';

/**
 * The round `+` on a product card. The list does not say which variants a product has, so the size
 * picker always opens first. Success sends a heart to the cart and a toast; failures say why.
 */
export function ProductAddButton({ product }: { product: ProductSummary }) {
  const t = useTranslations('product');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const addToCart = useAddToCart();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = useState(false);
  const name = product.name ?? '';

  const add = (variantId: string) => {
    setPicking(false);
    addToCart.mutate(
      { variantId },
      {
        onSuccess: () => {
          if (buttonRef.current) void flyHeart(buttonRef.current);
          toast(t('addedToCart', { name }));
        },
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  return (
    <>
      <Button
        ref={buttonRef}
        variant="icon"
        loading={addToCart.isPending}
        aria-label={t('chooseSizeFor', { name })}
        aria-haspopup="dialog"
        onClick={() => {
          setPicking(true);
        }}
      >
        <PlusIcon />
      </Button>
      <VariantPickerDialog
        productId={product.productId}
        productName={name}
        open={picking}
        onOpenChange={setPicking}
        onPick={add}
      />
    </>
  );
}
