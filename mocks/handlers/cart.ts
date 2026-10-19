import { HttpResponse, http } from 'msw';
import { products } from '../fixtures/catalog';

type Line = { id: string; productVariantId: string; quantity: number };

/** In-memory carts, like the database would keep them. Lost on reload, as a fresh browser would be. */
const carts = new Map<string, Line[]>();

const notEnoughStock = () =>
  HttpResponse.json(
    {
      status: 400,
      title: 'Request not allowed',
      detail: 'Il n’en reste plus assez en stock pour en ajouter un de plus.',
    },
    { status: 400 },
  );
const notFound = () => HttpResponse.json({ status: 404, title: 'Not found' }, { status: 404 });

function findVariant(variantId: string) {
  for (const product of products) {
    const variant = product.variants.find((candidate) => candidate.id === variantId);
    if (variant) return { product, variant };
  }
  return undefined;
}

/** CartResponseDto plus the line image the storefront still needs (docs/api-needs.md). */
function cartResponse(id: string, lines: Line[]) {
  const items = lines.flatMap((line) => {
    const found = findVariant(line.productVariantId);
    if (!found) return [];
    const unitPrice = found.variant.price;
    return [
      {
        id: line.id,
        productVariantId: line.productVariantId,
        productId: found.product.productId,
        productName: found.product.name,
        size: found.variant.size,
        color: null,
        unitPrice,
        quantity: line.quantity,
        lineTotal: Math.round(unitPrice * line.quantity * 100) / 100,
        giftListItemId: null,
        imageUrl: found.product.imageUrl,
      },
    ];
  });
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  return { id, userId: null, anonymousId: id, items, subtotal };
}

export const cartHandlers = [
  http.post('*/api/carts', () => {
    const id = crypto.randomUUID();
    carts.set(id, []);
    return HttpResponse.json({ id });
  }),

  http.get('*/api/carts/:id', ({ params }) => {
    const lines = carts.get(String(params.id));
    return lines ? HttpResponse.json(cartResponse(String(params.id), lines)) : notFound();
  }),

  http.post('*/api/carts/:id/items', async ({ params, request }) => {
    const lines = carts.get(String(params.id));
    const body = (await request.json()) as { productVariantId: string; quantity: number };
    const found = findVariant(body.productVariantId);
    if (!lines || !found) return notFound();

    const existing = lines.find((line) => line.productVariantId === body.productVariantId);
    const wanted = (existing?.quantity ?? 0) + body.quantity;
    if (wanted > found.variant.available) return notEnoughStock();

    if (existing) existing.quantity = wanted;
    else
      lines.push({
        id: crypto.randomUUID(),
        productVariantId: body.productVariantId,
        quantity: wanted,
      });
    return new HttpResponse(null, { status: 204 });
  }),

  http.patch('*/api/carts/:id/items/:itemId', async ({ params, request }) => {
    const line = carts.get(String(params.id))?.find((candidate) => candidate.id === params.itemId);
    const { quantity } = (await request.json()) as { quantity: number };
    const found = line && findVariant(line.productVariantId);
    if (!line || !found) return notFound();
    if (quantity > found.variant.available) return notEnoughStock();

    line.quantity = quantity;
    return new HttpResponse(null, { status: 204 });
  }),

  http.delete('*/api/carts/:id/items/:itemId', ({ params }) => {
    const lines = carts.get(String(params.id));
    if (!lines) return notFound();
    carts.set(
      String(params.id),
      lines.filter((line) => line.id !== params.itemId),
    );
    return new HttpResponse(null, { status: 204 });
  }),
];

/** Tests start from empty carts. */
export function resetCarts() {
  carts.clear();
}
