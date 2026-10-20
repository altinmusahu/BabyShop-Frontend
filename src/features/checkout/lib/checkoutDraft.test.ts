import { checkoutDraft, isPaymentMethod } from './checkoutDraft';

describe('checkoutDraft', () => {
  afterEach(() => {
    checkoutDraft.clear();
  });

  it('keeps what was typed for the tab', () => {
    checkoutDraft.update({ paymentMethod: 'Twint' });
    expect(checkoutDraft.get().paymentMethod).toBe('Twint');
    expect(window.sessionStorage.getItem('babyin.checkout')).toContain('Twint');
  });

  it('merges updates and tells subscribers', () => {
    const listener = vi.fn();
    const unsubscribe = checkoutDraft.subscribe(listener);
    checkoutDraft.update({ selectedMethodId: 'priority' });
    checkoutDraft.update({ paymentMethod: 'Card' });

    expect(checkoutDraft.get()).toMatchObject({
      selectedMethodId: 'priority',
      paymentMethod: 'Card',
    });
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it('forgets everything once cleared', () => {
    checkoutDraft.update({ paymentMethod: 'Invoice' });
    checkoutDraft.clear();
    expect(checkoutDraft.get().paymentMethod).toBeNull();
    expect(window.sessionStorage.getItem('babyin.checkout')).toBeNull();
  });

  it('recognises payment methods', () => {
    expect(isPaymentMethod('Twint')).toBe(true);
    expect(isPaymentMethod('Bitcoin')).toBe(false);
  });
});
