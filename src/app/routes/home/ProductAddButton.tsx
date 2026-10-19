import { useRef, useState } from 'react';
import { useTranslations } from 'use-intl';
import { useAddToCart } from '@/features/cart';
import { VariantPickerDialog, type ProductSummary } from '@/features/catalog';
import { userMessage } from '@/shared/api/errors';
import { Button, flyHeart, PlusIcon, useToast } from '@/shared/ui';

/**
 * The round `+` on a product card. One variant: added straight away. Several: the size picker
 * opens first. Success sends a heart to the cart and a toast; failures say why.
 */
export function ProductAddButton({ product }: { product: ProductSummary }) {
  const t = useTranslations('product');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const addToCart = useAddToCart();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [picking, setPicking] = useState(false);
  const name = product.name ?? '';
  const soldOut = product.available <= 0;
  const hasSizes = product.variantCount > 1;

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
        disabled={soldOut}
        aria-label={
          soldOut
            ? t('soldOutFor', { name })
            : hasSizes
              ? t('chooseSizeFor', { name })
              : t('add', { name })
        }
        aria-haspopup={hasSizes ? 'dialog' : undefined}
        onClick={() => {
          if (hasSizes) setPicking(true);
          else add(product.defaultVariantId);
        }}
      >
        <PlusIcon />
      </Button>
      {hasSizes && (
        <VariantPickerDialog
          productId={product.productId}
          productName={name}
          open={picking}
          onOpenChange={setPicking}
          onPick={add}
        />
      )}
    </>
  );
}
