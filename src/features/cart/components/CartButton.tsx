import { useTranslations } from 'use-intl';
import { BagIcon, Sheet, SheetContent, SheetTrigger } from '@/shared/ui';
import { useCart } from '../hooks/useCart';
import { CartFooter } from './CartFooter';
import { CartPanel } from './CartPanel';

/**
 * Header cart icon with the item count; opens the cart sheet. It is also where the add-to-cart
 * heart lands (`data-cart-target`).
 */
export function CartButton() {
  const t = useTranslations('cart');
  const { cart } = useCart();
  const count = cart?.items.reduce((sum, line) => sum + line.quantity, 0) ?? 0;

  return (
    <Sheet>
      <SheetTrigger
        data-cart-target
        aria-label={t('open', { count })}
        className="relative grid size-12 cursor-pointer place-items-center rounded-full bg-deep text-white transition-transform hover:-translate-y-px"
      >
        <BagIcon />
        {count > 0 && (
          <span
            key={count}
            aria-hidden="true"
            className="absolute -top-1 -right-1 grid h-5.5 min-w-5.5 animate-pop-in place-items-center rounded-full border-2 border-white bg-coeur px-1.5 text-small font-extrabold"
          >
            {count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent title={t('title')} footer={<CartFooter />}>
        <CartPanel />
      </SheetContent>
    </Sheet>
  );
}
