import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { paths } from '@/shared/i18n/paths';
import { cn } from '@/shared/lib/cn';
import { buttonVariants, Price, SheetClose } from '@/shared/ui';
import { useCart } from '../hooks/useCart';

/** Sticky bottom of the cart sheet: the subtotal the API computed, the cart page and checkout. */
export function CartFooter() {
  const t = useTranslations('cart');
  const locale = useLocale();
  const { cart } = useCart();
  const empty = !cart || cart.items.length === 0;

  return (
    <div className="flex flex-col gap-3">
      {!empty && (
        <p className="flex items-baseline justify-between text-body font-extrabold">
          <span>{t('subtotal')}</span>
          <Price amount={cart.subtotal} />
        </p>
      )}
      {empty ? (
        <span className={cn(buttonVariants({ size: 'lg' }), 'pointer-events-none opacity-50')}>
          {t('checkout')}
        </span>
      ) : (
        <>
          <SheetClose asChild>
            <Link to={paths.checkoutContact(locale)} className={buttonVariants({ size: 'lg' })}>
              {t('checkout')}
            </Link>
          </SheetClose>
          <SheetClose asChild>
            <Link to={paths.cart(locale)} className={buttonVariants({ variant: 'ghost' })}>
              {t('viewCart')}
            </Link>
          </SheetClose>
        </>
      )}
    </div>
  );
}
