const STORAGE_KEY = 'babyin.checkout';

export const paymentMethods = [
  'Twint',
  'ApplePay',
  'Card',
  'PostFinance',
  'Invoice',
  'GiftCard',
] as const;
export type PaymentMethod = (typeof paymentMethods)[number];

export type DraftAddress = {
  firstName: string;
  lastName: string;
  /** The maternity ward, for deliveries to the hospital. */
  company: string;
  streetLine: string;
  complement: string;
  postalCode: string;
  city: string;
  countryCode: 'CH' | 'LI';
};

export type CheckoutDraft = {
  contact: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    newsletter: boolean;
  } | null;
  shipping: {
    address: DraftAddress;
    billingSame: boolean;
    billing: DraftAddress | null;
    methodId: string;
    isGift: boolean;
    giftMessage: string;
  } | null;
  /** The delivery method chosen so far, so the summary shows its price before the step is done. */
  selectedMethodId: string | null;
  paymentMethod: PaymentMethod | null;
};

const empty: CheckoutDraft = {
  contact: null,
  shipping: null,
  selectedMethodId: null,
  paymentMethod: null,
};

function read(): CheckoutDraft {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<CheckoutDraft>) } : empty;
  } catch {
    return empty;
  }
}

let current = read();
const listeners = new Set<() => void>();

/**
 * What the customer typed in the checkout steps, kept for the tab (sessionStorage) so a reload or
 * the Back button never loses it, and forgotten once the order is paid. Contains no card data:
 * cards are typed on the payment provider's page.
 */
export const checkoutDraft = {
  get: (): CheckoutDraft => current,

  update: (changes: Partial<CheckoutDraft>) => {
    current = { ...current, ...changes };
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      // The draft then lives in memory for this page only.
    }
    for (const listener of listeners) listener();
  },

  clear: () => {
    current = empty;
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing stored.
    }
    for (const listener of listeners) listener();
  },

  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

/** An empty Swiss address for the delivery step, named after the contact step's person. */
export function blankAddress(contact: CheckoutDraft['contact']): DraftAddress {
  return {
    firstName: contact?.firstName ?? '',
    lastName: contact?.lastName ?? '',
    company: '',
    streetLine: '',
    complement: '',
    postalCode: '',
    city: '',
    countryCode: 'CH',
  };
}

export function isPaymentMethod(value: string | null): value is PaymentMethod {
  return paymentMethods.some((method) => method === value);
}
