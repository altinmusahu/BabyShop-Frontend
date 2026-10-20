import { HttpResponse, http } from 'msw';
import { findVariant, products, variantName } from '../fixtures/catalog';
import { findGiftList, giftLists, type MockGiftList } from '../fixtures/giftLists';
import {
  badRequest,
  created,
  currentUserId,
  noContent,
  normalize,
  notFound,
  unauthorized,
} from './http';

const counts = (list: MockGiftList) => ({
  totalCount: list.items.reduce((sum, item) => sum + item.quantityWanted, 0),
  offeredCount: list.items.reduce((sum, item) => sum + item.quantityPurchased, 0),
});

/** GiftListResponseDto plus what the guests' page shows (docs/api-needs.md). */
function sharedResponse(list: MockGiftList) {
  const contributionProduct = products.find(
    (product) => product.slug === list.contribution?.productSlug,
  );
  return {
    id: list.id,
    ownerUserId: list.ownerUserId,
    title: list.title,
    parentNames: list.parentNames,
    babyName: list.babyName,
    message: list.message,
    shareCode: list.shareCode,
    eventDate: list.eventDate,
    theme: list.theme,
    visibility: list.visibility,
    deliveryPreference: list.deliveryPreference,
    isActive: list.isActive,
    ...counts(list),
    contribution:
      list.contribution && contributionProduct
        ? {
            productName: contributionProduct.name,
            imageUrl: contributionProduct.imageUrl,
            goal: list.contribution.goal,
            raised: list.contribution.raised,
            count: list.contribution.count,
          }
        : null,
    items: list.items.flatMap((item) => {
      const found = findVariant(item.productVariantId);
      if (!found) return [];
      const { product, variant } = found;
      return [
        {
          ...item,
          productId: product.productId,
          productSlug: product.slug,
          productName: product.name,
          variantName: variantName(product, variant),
          note: item.note,
          imageUrl: `/mocks/products/${variant.image}.svg`,
          price: variant.price,
          available: variant.available,
        },
      ];
    }),
  };
}

type CreateBody = {
  ownerUserId: string;
  title: string;
  parentNames: string[];
  babyName: string | null;
  message: string | null;
  eventDate: string | null;
  theme: MockGiftList['theme'];
  visibility: MockGiftList['visibility'];
  deliveryPreference: MockGiftList['deliveryPreference'];
  shippingAddressId: string | null;
};

const slugify = (names: string[]) =>
  normalize(names.join('-'))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'notre-liste';

export const giftListHandlers = [
  http.get('*/api/gift-lists/search', ({ request }) => {
    const q = normalize(new URL(request.url).searchParams.get('q') ?? '');
    const found = giftLists.filter(
      (list) => q.length > 1 && (normalize(list.title).includes(q) || list.shareCode === q),
    );
    return HttpResponse.json(
      found.map((list) => ({
        shareCode: list.shareCode,
        title: list.title,
        eventDate: list.eventDate,
      })),
    );
  }),

  http.get('*/api/gift-lists', ({ request }) => {
    const userId = currentUserId(request);
    if (!userId) return unauthorized();
    return HttpResponse.json(
      giftLists.filter((list) => list.ownerUserId === userId).map(sharedResponse),
    );
  }),

  http.post('*/api/gift-lists', async ({ request }) => {
    const userId = currentUserId(request);
    if (!userId) return unauthorized();
    const body = (await request.json()) as CreateBody;
    if (giftLists.some((list) => list.ownerUserId === userId)) {
      return badRequest(
        'Vous avez déjà une liste de naissance. Vous pouvez la modifier depuis votre compte.',
      );
    }
    let shareCode = slugify(body.parentNames);
    while (findGiftList(shareCode))
      shareCode = `${shareCode}-${String(Math.floor(Math.random() * 90 + 10))}`;
    const list: MockGiftList = {
      ...body,
      id: crypto.randomUUID(),
      ownerUserId: userId,
      shareCode,
      isActive: true,
      items: [],
      contribution: null,
    };
    giftLists.push(list);
    return created({ id: list.id, shareCode });
  }),

  http.post('*/api/gift-lists/:id/items', async ({ params, request }) => {
    const list = giftLists.find((candidate) => candidate.id === params.id);
    if (!list) return notFound();
    if (list.ownerUserId !== currentUserId(request)) return unauthorized();
    const body = (await request.json()) as {
      productVariantId: string;
      quantityWanted: number;
      priority: number;
      note: string | null;
    };
    const existing = list.items.find((item) => item.productVariantId === body.productVariantId);
    if (existing) existing.quantityWanted += body.quantityWanted;
    else list.items.push({ ...body, id: crypto.randomUUID(), quantityPurchased: 0 });
    return created({ id: list.id });
  }),

  http.get('*/api/gift-lists/shared/:shareCode', ({ params }) => {
    const list = findGiftList(String(params.shareCode));
    return list ? HttpResponse.json(sharedResponse(list)) : notFound();
  }),

  http.post('*/api/gift-lists/shared/:shareCode/contributions', async ({ params, request }) => {
    const list = findGiftList(String(params.shareCode));
    if (!list?.contribution) return notFound();
    const { amount } = (await request.json()) as { amount: number };
    if (amount < 10) return badRequest('Une participation commence à CHF 10.00.');
    list.contribution.raised += amount;
    list.contribution.count += 1;
    return noContent();
  }),
];
