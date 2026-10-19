import { freeShippingThreshold } from './freeShippingThreshold';

const method = (price: number, threshold: number | null) => ({
  id: String(price),
  name: null,
  price,
  freeShippingThreshold: threshold,
  minDeliveryDays: 1,
  maxDeliveryDays: 2,
});

describe('freeShippingThreshold', () => {
  it('uses the threshold of the cheapest method', () => {
    expect(freeShippingThreshold([method(9, null), method(7, 80)])).toBe(80);
  });

  it('is null when nothing ships for free or there is no method', () => {
    expect(freeShippingThreshold([method(7, null)])).toBeNull();
    expect(freeShippingThreshold([])).toBeNull();
  });
});
