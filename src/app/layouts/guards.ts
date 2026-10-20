import { redirect, type LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { authQueries } from '@/features/auth';
import { cartIdStore, cartQueries } from '@/features/cart';
import { checkoutDraft, isPaymentMethod } from '@/features/checkout';
import { sessionStore } from '@/shared/api/session';
import { isLocale, type Locale } from '@/shared/i18n/config';
import { paths } from '@/shared/i18n/paths';

const localeOf = (params: LoaderFunctionArgs['params']): Locale =>
  isLocale(params.locale) ? params.locale : 'fr';

/**
 * Account pages: signed-in customers only. Guests go to the sign-in page and come back here.
 * The profile is loaded before the page, so it never flashes as a guest.
 */
export async function requireCustomer({ params, request }: LoaderFunctionArgs) {
  const locale = localeOf(params);
  const { pathname, search } = new URL(request.url);
  const toLogin = () => redirect(paths.login(locale, `${pathname}${search}`));
  if (!sessionStore.get()) throw toLogin();
  const user = await queryClient.query(authQueries.me()).catch(() => null);
  if (!user) throw toLogin();
  return null;
}

/** Sign-in and sign-up: someone already signed in goes straight to their account. */
export function guestsOnly({ params }: LoaderFunctionArgs) {
  if (sessionStore.get()) throw redirect(paths.account(localeOf(params)));
  return null;
}

/** Checkout needs a cart with something in it; otherwise back to the (empty) cart page. */
export async function requireCart({ params }: LoaderFunctionArgs) {
  const locale = localeOf(params);
  const cartId = cartIdStore.get();
  if (!cartId) throw redirect(paths.cart(locale));
  const cart = await queryClient.query(cartQueries.detail(cartId, locale)).catch(() => null);
  if (!cart || cart.items.length === 0) throw redirect(paths.cart(locale));
  return null;
}

/** "Payer avec TWINT" from the cart opens checkout with TWINT already chosen. */
export function startCheckout({ request }: LoaderFunctionArgs) {
  const method = new URL(request.url).searchParams.get('paiement');
  if (isPaymentMethod(method)) checkoutDraft.update({ paymentMethod: method });
  return null;
}

/** Steps go in order: the delivery step needs the contact, the payment step needs the delivery. */
export function requireStep(step: 'contact' | 'shipping') {
  return ({ params }: LoaderFunctionArgs) => {
    const locale = localeOf(params);
    const draft = checkoutDraft.get();
    if (!draft.contact) throw redirect(paths.checkoutContact(locale));
    if (step === 'shipping' && !draft.shipping) throw redirect(paths.checkoutShipping(locale));
    return null;
  };
}
