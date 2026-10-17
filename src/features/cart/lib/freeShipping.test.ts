import { freeShippingProgress } from './freeShipping';

describe('freeShippingProgress', () => {
  it('shows what is left to reach the threshold', () => {
    expect(freeShippingProgress(68, 80)).toEqual({ remaining: 12, ratio: 0.85 });
  });

  it('avoids floating point leftovers', () => {
    expect(freeShippingProgress(55.1, 80).remaining).toBe(24.9);
  });

  it('stops at zero once the threshold is reached', () => {
    expect(freeShippingProgress(95.5, 80)).toEqual({ remaining: 0, ratio: 1 });
  });

  it('treats a zero threshold as always free', () => {
    expect(freeShippingProgress(0, 0)).toEqual({ remaining: 0, ratio: 1 });
  });
});
