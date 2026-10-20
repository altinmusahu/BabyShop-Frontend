import { HttpResponse, http } from 'msw';
import { findOrder, orders } from '../fixtures/orders';
import { badRequest, created, currentUserId, notFound, round, unauthorized } from './http';

const PICKUP_FEE = 4;

type ReturnRecord = {
  id: string;
  number: number;
  orderId: string;
  status: 'Requested' | 'Approved' | 'Rejected' | 'Received' | 'Completed';
  resolution: 'Refund' | 'StoreCredit' | 'Exchange';
  returnMethod: string;
  createdAt: string;
  refundedAt: string | null;
  amount: number;
  items: { orderItemId: string; quantity: number; reason: string }[];
};

const returns: ReturnRecord[] = [
  {
    id: 'f0000000-0000-4000-8000-000000000301',
    number: 301,
    orderId: '0d000000-0000-4000-8000-000000010103',
    status: 'Completed',
    resolution: 'Refund',
    returnMethod: 'QrCode',
    createdAt: '2026-09-16T10:00:00Z',
    refundedAt: '2026-09-22T09:00:00Z',
    amount: 34.9,
    items: [
      { orderItemId: 'a11010300-0000-4000-8000-000000000000', quantity: 1, reason: 'TooSmall' },
    ],
  },
];

type QuoteBody = {
  orderId: string;
  items: { orderItemId: string; quantity: number }[];
  returnMethod: string;
};

function quote(body: QuoteBody) {
  const order = findOrder(body.orderId);
  const lines = body.items.flatMap((selected) => {
    const item = order?.items.find((candidate) => candidate.id === selected.orderItemId);
    return item ? [{ ...item, quantity: Math.min(selected.quantity, item.quantity) }] : [];
  });
  const itemsTotal = round(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
  const fee = body.returnMethod === 'Pickup' && lines.length > 0 ? PICKUP_FEE : 0;
  return {
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    itemsTotal,
    fee,
    refund: round(Math.max(0, itemsTotal - fee)),
  };
}

export const returnHandlers = [
  http.post('*/api/returns/quote', async ({ request }) =>
    HttpResponse.json(quote((await request.json()) as QuoteBody)),
  ),

  http.post('*/api/returns', async ({ request }) => {
    const body = (await request.json()) as QuoteBody & {
      resolution: ReturnRecord['resolution'];
      items: { orderItemId: string; quantity: number; reason: string }[];
    };
    const order = findOrder(body.orderId);
    if (!order) return notFound();
    if (body.items.length === 0) return badRequest('Choisissez au moins un article à retourner.');
    const record: ReturnRecord = {
      id: crypto.randomUUID(),
      number: 300 + returns.length + 1,
      orderId: order.id,
      status: 'Requested',
      resolution: body.resolution,
      returnMethod: body.returnMethod,
      createdAt: new Date().toISOString(),
      refundedAt: null,
      amount: quote(body).refund,
      items: body.items,
    };
    returns.unshift(record);
    return created({
      id: record.id,
      number: record.number,
      qrCodeUrl: body.returnMethod === 'QrCode' ? '/mocks/returns/qr.svg' : null,
      labelUrl: body.returnMethod === 'Label' ? '/mocks/returns/qr.svg' : null,
    });
  }),

  http.get('*/api/returns', ({ request }) => {
    const userId = currentUserId(request);
    if (!userId) return unauthorized();
    const mine = returns.flatMap((record) => {
      const order = orders.find(
        (candidate) => candidate.id === record.orderId && candidate.userId === userId,
      );
      if (!order) return [];
      return [
        {
          id: record.id,
          number: record.number,
          orderId: order.id,
          orderNumber: order.orderNumber,
          status: record.status,
          resolution: record.resolution,
          createdAt: record.createdAt,
          refundedAt: record.refundedAt,
          amount: record.amount,
          items: record.items.flatMap((selected) => {
            const item =
              order.items.find((candidate) => candidate.id === selected.orderItemId) ??
              order.items[0];
            return item
              ? [
                  {
                    productName: item.productName,
                    imageUrl: item.imageUrl,
                    quantity: selected.quantity,
                  },
                ]
              : [];
          }),
        },
      ];
    });
    return HttpResponse.json(mine);
  }),
];
