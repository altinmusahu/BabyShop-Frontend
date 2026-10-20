import { HttpResponse, http } from 'msw';
import { findVariant, shippingMethods, variantName } from '../fixtures/catalog';
import { addWorkingDays, badRequest, language, noContent, notFound, round } from './http';

type Line = {
  id: string;
  productVariantId: string;
  quantity: number;
  giftListItemId: string | null;
};
type MockCart = { lines: Line[]; couponCode: string | null; giftWrap: boolean };

/** Promotion codes the mock knows, and what they take off the subtotal. */
const coupons: Record<string, { rate: number; label: string }> = {
  BIENVENUE: { rate: 0.15, label: 'Code BIENVENUE (−15 %)' },
  NAISSANCE10: { rate: 0.1, label: 'Code NAISSANCE10 (−10 %)' },
};
const GIFT_WRAP_PRICE = 4.9;
const VAT_RATE = 2.6;

/** In-memory carts, like the database would keep them. Lost on reload, as a fresh browser would be. */
const carts = new Map<string, MockCart>();

export const findCart = (id: string) => carts.get(id);
export const deleteCart = (id: string) => carts.delete(id);
export const cartProductIds = (id: string) =>
  (carts.get(id)?.lines ?? []).flatMap(
    (line) => findVariant(line.productVariantId)?.product.productId ?? [],
  );

const notEnoughStock = () =>
  badRequest('Il n’en reste plus assez en stock pour en ajouter un de plus.');

/** CartResponseDto plus the line fields the storefront still needs (docs/api-needs.md). */
export function cartResponse(id: string, cart: MockCart) {
  const items = cart.lines.flatMap((line) => {
    const found = findVariant(line.productVariantId);
    if (!found) return [];
    const { product, variant } = found;
    return [
      {
        id: line.id,
        productVariantId: line.productVariantId,
        productId: product.productId,
        productName: product.name,
        productSlug: product.slug,
        size: variant.size,
        color: variant.color,
        variantName: variantName(product, variant),
        ageHint: variant.ageHint,
        unitPrice: variant.price,
        quantity: line.quantity,
        lineTotal: round(variant.price * line.quantity),
        available: variant.available,
        giftListItemId: line.giftListItemId,
        imageUrl: `/mocks/products/${variant.image}.svg`,
      },
    ];
  });
  const subtotal = round(items.reduce((sum, item) => sum + item.lineTotal, 0));
  return {
    id,
    userId: null,
    anonymousId: id,
    items,
    subtotal,
    couponCode: cart.couponCode,
    giftWrap: cart.giftWrap,
  };
}

/** Everything the summary shows, computed here and never in the browser. */
export function cartQuote(id: string, cart: MockCart, shippingMethodId: string | null) {
  const { items, subtotal } = cartResponse(id, cart);
  const coupon = cart.couponCode ? coupons[cart.couponCode] : undefined;
  const discount = coupon ? round(subtotal * coupon.rate) : 0;
  const options = shippingMethods.map((method) => ({
    methodId: method.id,
    price:
      method.freeShippingThreshold !== null && subtotal >= method.freeShippingThreshold
        ? 0
        : method.price,
    estimatedDelivery: addWorkingDays(new Date(), method.minDeliveryDays),
  }));
  const chosen = options.find((option) => option.methodId === shippingMethodId) ?? options[0];
  const method = shippingMethods.find((candidate) => candidate.id === chosen?.methodId);
  const giftWrapPrice = cart.giftWrap ? GIFT_WRAP_PRICE : 0;
  const total = round(subtotal - discount + (chosen?.price ?? 0) + giftWrapPrice);
  return {
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    discount:
      coupon && cart.couponCode
        ? { code: cart.couponCode, label: coupon.label, amount: discount }
        : null,
    giftWrap: { selected: cart.giftWrap, price: GIFT_WRAP_PRICE },
    shipping: { methodId: method?.id ?? '', name: method?.name ?? '', price: chosen?.price ?? 0 },
    shippingOptions: options,
    total,
    vatRate: VAT_RATE,
    vatAmount: round((total * VAT_RATE) / (100 + VAT_RATE)),
  };
}

export const cartHandlers = [
  http.post('*/api/carts', () => {
    const id = crypto.randomUUID();
    carts.set(id, { lines: [], couponCode: null, giftWrap: false });
    return HttpResponse.json({ id });
  }),

  http.get('*/api/carts/:id', ({ params }) => {
    const cart = carts.get(String(params.id));
    return cart ? HttpResponse.json(cartResponse(String(params.id), cart)) : notFound();
  }),

  http.get('*/api/carts/:id/quote', ({ params, request }) => {
    const cart = carts.get(String(params.id));
    const url = new URL(request.url);
    language(url);
    return cart
      ? HttpResponse.json(
          cartQuote(String(params.id), cart, url.searchParams.get('shippingMethodId')),
        )
      : notFound();
  }),

  http.post('*/api/carts/:id/items', async ({ params, request }) => {
    const cart = carts.get(String(params.id));
    const body = (await request.json()) as {
      productVariantId: string;
      quantity: number;
      giftListItemId: string | null;
    };
    const found = findVariant(body.productVariantId);
    if (!cart || !found) return notFound();

    const existing = cart.lines.find((line) => line.productVariantId === body.productVariantId);
    const wanted = (existing?.quantity ?? 0) + body.quantity;
    if (wanted > found.variant.available) return notEnoughStock();

    if (existing) existing.quantity = wanted;
    else
      cart.lines.push({
        id: crypto.randomUUID(),
        productVariantId: body.productVariantId,
        quantity: wanted,
        giftListItemId: body.giftListItemId,
      });
    return noContent();
  }),

  http.patch('*/api/carts/:id/items/:itemId', async ({ params, request }) => {
    const line = carts
      .get(String(params.id))
      ?.lines.find((candidate) => candidate.id === params.itemId);
    const { quantity } = (await request.json()) as { quantity: number };
    const found = line && findVariant(line.productVariantId);
    if (!line || !found) return notFound();
    if (quantity > found.variant.available) return notEnoughStock();

    line.quantity = quantity;
    return noContent();
  }),

  http.delete('*/api/carts/:id/items/:itemId', ({ params }) => {
    const cart = carts.get(String(params.id));
    if (!cart) return notFound();
    cart.lines = cart.lines.filter((line) => line.id !== params.itemId);
    return noContent();
  }),

  http.put('*/api/carts/:id/coupon', async ({ params, request }) => {
    const cart = carts.get(String(params.id));
    if (!cart) return notFound();
    const { code } = (await request.json()) as { code: string };
    const normalized = code.trim().toUpperCase();
    if (!coupons[normalized]) {
      return badRequest(
        'Ce code n’est pas valable. Vérifiez l’orthographe ou sa date de validité.',
      );
    }
    cart.couponCode = normalized;
    return noContent();
  }),

  http.delete('*/api/carts/:id/coupon', ({ params }) => {
    const cart = carts.get(String(params.id));
    if (!cart) return notFound();
    cart.couponCode = null;
    return noContent();
  }),

  http.put('*/api/carts/:id/gift-wrap', async ({ params, request }) => {
    const cart = carts.get(String(params.id));
    if (!cart) return notFound();
    cart.giftWrap = ((await request.json()) as { enabled: boolean }).enabled;
    return noContent();
  }),
];

/** Tests start from empty carts. */
export function resetCarts() {
  carts.clear();
}
