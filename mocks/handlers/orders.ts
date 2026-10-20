import { HttpResponse, http } from 'msw';
import { shippingMethods } from '../fixtures/catalog';
import {
  findOrder,
  findOrderByNumber,
  orderItem,
  orders,
  type MockOrder,
} from '../fixtures/orders';
import { cartQuote, deleteCart, findCart } from './cart';
import { addWorkingDays, badRequest, created, currentUserId, notFound, unauthorized } from './http';

/** The cart each unpaid order came from: it is converted (deleted) once the order is paid. */
const orderCarts = new Map<string, string>();

/** Access codes handed out by the guest lookup ("Suivre ma commande"). */
const trackingCodes = new Map<string, string>([['10248', 'K7M2Q9']]);

function orderResponse(order: MockOrder) {
  return {
    ...order,
    currency: 'CHF',
    voucherTotal: 0,
    amountDue: order.paymentStatus === 'Paid' ? 0 : order.grandTotal,
    customerNote: null,
    cancelledAt: null,
    items: order.items.map((item) => ({
      ...item,
      discountAmount: 0,
      vatRate: order.vatRate,
      taxAmount: 0,
    })),
  };
}

function listItem(order: MockOrder) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    currency: 'CHF',
    grandTotal: order.grandTotal,
    placedAt: order.placedAt,
    createdAt: order.placedAt,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    imageUrls: order.items.map((item) => item.imageUrl),
    deliveredAt: order.deliveredAt,
    refundedAt: order.refundedAt,
    returnableUntil: order.returnableUntil,
    estimatedDelivery: order.estimatedDelivery,
  };
}

function trackingResponse(order: MockOrder, isOwner: boolean) {
  return {
    orderNumber: order.orderNumber,
    fulfillmentStatus: order.fulfillmentStatus,
    estimatedDelivery: order.estimatedDelivery,
    shippingAddress: order.shippingAddress,
    shippingMethodName: order.shippingMethodName,
    carrier: order.tracking?.carrier ?? 'La Poste',
    trackingNumber: order.tracking?.trackingNumber ?? null,
    trackingUrl: order.tracking?.trackingUrl ?? null,
    steps: order.tracking?.steps ?? [{ key: 'received', at: order.placedAt, place: null }],
    events: order.tracking?.events ?? [],
    items: order.items.map(({ productName, variantName, quantity, imageUrl }) => ({
      productName,
      variantName,
      quantity,
      imageUrl,
    })),
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    grandTotal: order.grandTotal,
    isOwner,
  };
}

type PlaceOrderBody = {
  cartId: string;
  email: string;
  language: string;
  shippingMethodId: string;
  shippingAddress: MockOrder['shippingAddress'];
  billingAddress: MockOrder['billingAddress'];
  isGift: boolean;
  giftMessage: string | null;
  paymentMethod: MockOrder['paymentMethod'];
};

const nextNumber = () => Math.max(...orders.map((order) => order.orderNumber)) + 1;

export const orderHandlers = [
  http.post('*/api/orders', async ({ request }) => {
    const body = (await request.json()) as PlaceOrderBody;
    const cart = findCart(body.cartId);
    if (!cart || cart.lines.length === 0)
      return badRequest('Votre panier est vide : ajoutez un article pour commander.');
    const quote = cartQuote(body.cartId, cart, body.shippingMethodId);
    const method = shippingMethods.find((candidate) => candidate.id === quote.shipping.methodId);
    const orderNumber = nextNumber();
    const placedAt = new Date().toISOString();
    const order: MockOrder = {
      id: `0d000000-0000-4000-8000-0000000${String(orderNumber).padStart(5, '0')}`,
      orderNumber,
      userId: currentUserId(request),
      email: body.email,
      language: body.language,
      status: 'Placed',
      paymentStatus: 'Unpaid',
      fulfillmentStatus: 'Unfulfilled',
      subtotal: quote.subtotal,
      discountTotal: quote.discount?.amount ?? 0,
      discountCode: quote.discount?.code ?? null,
      shippingTotal: quote.shipping.price,
      giftWrapTotal: quote.giftWrap.selected ? quote.giftWrap.price : 0,
      vatRate: quote.vatRate,
      taxTotal: quote.vatAmount,
      grandTotal: quote.total,
      shippingMethodCode: method?.code ?? '',
      shippingMethodName: method?.name ?? '',
      paymentMethod: body.paymentMethod,
      shippingAddress: body.shippingAddress,
      billingAddress: body.billingAddress,
      isGift: body.isGift,
      giftMessage: body.giftMessage,
      placedAt,
      deliveredAt: null,
      refundedAt: null,
      returnableUntil: null,
      estimatedDelivery: {
        date: addWorkingDays(new Date(), method?.minDeliveryDays ?? 1),
        from: '09:00',
        to: '13:00',
      },
      items: cart.lines.map((line, index) =>
        orderItem(
          `a1${String(orderNumber)}00-0000-4000-8000-00000000000${String(index)}`,
          line.productVariantId,
          line.quantity,
        ),
      ),
      tracking: null,
    };
    orders.unshift(order);
    orderCarts.set(order.id, body.cartId);
    return created({ id: order.id, orderNumber });
  }),

  http.post('*/api/orders/:id/payment-session', async ({ params, request }) => {
    const order = findOrder(String(params.id));
    if (!order) return notFound();
    const { method } = (await request.json()) as { method: string };
    if (method === 'Invoice' && order.grandTotal > 1000) {
      return badRequest(
        'La facture n’est possible que jusqu’à CHF 1’000. Choisissez un autre moyen de paiement.',
      );
    }
    order.paymentStatus = 'Paid';
    order.status = 'Processing';
    deleteCart(orderCarts.get(order.id) ?? '');
    return HttpResponse.json({ status: 'paid', redirectUrl: null });
  }),

  http.get('*/api/orders', ({ request }) => {
    const userId = currentUserId(request);
    if (!userId) return unauthorized();
    const mine = orders.filter((order) => order.userId === userId).map(listItem);
    return HttpResponse.json({
      items: mine,
      page: 1,
      pageSize: 20,
      totalCount: mine.length,
      totalPages: 1,
    });
  }),

  http.get('*/api/orders/by-number/:orderNumber', ({ params, request }) => {
    const order = findOrderByNumber(String(params.orderNumber));
    if (!order) return notFound();
    if (order.userId !== currentUserId(request)) return notFound();
    return HttpResponse.json(orderResponse(order));
  }),

  http.post('*/api/orders/lookup', async ({ request }) => {
    const { orderNumber, emailOrPostalCode } = (await request.json()) as {
      orderNumber: string;
      emailOrPostalCode: string;
    };
    const order = findOrderByNumber(orderNumber);
    const proof = emailOrPostalCode.trim().toLowerCase();
    if (
      !order ||
      (order.email.toLowerCase() !== proof && order.shippingAddress.postalCode !== proof)
    )
      return notFound();
    const code = trackingCodes.get(orderNumber) ?? crypto.randomUUID().slice(0, 6).toUpperCase();
    trackingCodes.set(orderNumber, code);
    return HttpResponse.json({ orderNumber: order.orderNumber, code });
  }),

  http.get('*/api/orders/tracking/:orderNumber', ({ params, request }) => {
    const order = findOrderByNumber(String(params.orderNumber));
    const code = new URL(request.url).searchParams.get('code');
    if (!order) return notFound();
    const isOwner = order.userId !== null && order.userId === currentUserId(request);
    if (!isOwner && (!code || trackingCodes.get(String(order.orderNumber)) !== code))
      return notFound();
    return HttpResponse.json(trackingResponse(order, isOwner));
  }),

  http.get('*/api/orders/:id/invoice', ({ params }) => {
    const order = findOrder(String(params.id));
    if (!order) return notFound();
    const pdf = `%PDF-1.4\n% Facture BB-${String(order.orderNumber)} (exemple)\n%%EOF`;
    return new HttpResponse(pdf, { headers: { 'Content-Type': 'application/pdf' } });
  }),

  http.get('*/api/orders/:id', ({ params }) => {
    const order = findOrder(String(params.id));
    return order ? HttpResponse.json(orderResponse(order)) : notFound();
  }),

  http.get('*/api/vouchers/:code', ({ params }) => {
    if (String(params.code).toUpperCase() !== 'CADEAU-50') return notFound();
    return HttpResponse.json({
      id: crypto.randomUUID(),
      code: 'CADEAU-50',
      ownerUserId: null,
      campaignId: null,
      source: 'Purchased',
      initialAmount: 50,
      balance: 50,
      currency: 'CHF',
      status: 'Active',
      expiresAt: '2027-12-31T22:59:59Z',
      createdAt: '2026-06-01T08:00:00Z',
    });
  }),
];
