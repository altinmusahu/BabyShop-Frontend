import { daysUntil, orderState, stepStates } from './orderStatus';

const base = {
  status: 'Processing' as const,
  paymentStatus: 'Paid' as const,
  fulfillmentStatus: 'Unfulfilled' as const,
  deliveredAt: null,
  refundedAt: null,
  estimatedDelivery: null,
};

describe('orderState', () => {
  it('is being prepared until it ships', () => {
    expect(orderState(base)).toEqual({ kind: 'preparing' });
  });

  it('is on its way with the expected day', () => {
    expect(
      orderState({
        ...base,
        fulfillmentStatus: 'Shipped',
        estimatedDelivery: { date: '2026-10-21', from: '09:00', to: '13:00' },
      }),
    ).toEqual({ kind: 'onItsWay', expected: '2026-10-21' });
  });

  it('says delivered, refunded or cancelled', () => {
    expect(orderState({ ...base, fulfillmentStatus: 'Delivered', deliveredAt: 'x' }).kind).toBe(
      'delivered',
    );
    expect(
      orderState({ ...base, paymentStatus: 'Refunded', fulfillmentStatus: 'Returned' }).kind,
    ).toBe('refunded');
    expect(orderState({ ...base, status: 'Cancelled' }).kind).toBe('cancelled');
  });
});

describe('stepStates', () => {
  it('marks the first open step as current', () => {
    const steps = [
      { key: 'received' as const, at: 'a', place: null },
      { key: 'prepared' as const, at: 'b', place: null },
      { key: 'handedOver' as const, at: null, place: null },
      { key: 'delivered' as const, at: null, place: null },
    ];
    expect(stepStates(steps)).toEqual(['done', 'done', 'current', 'todo']);
  });
});

describe('daysUntil', () => {
  it('counts days in Swiss time', () => {
    expect(daysUntil('2026-10-21', new Date('2026-10-20T22:30:00Z'))).toBe(0);
    expect(daysUntil('2026-10-21', new Date('2026-10-20T08:00:00Z'))).toBe(1);
  });
});
