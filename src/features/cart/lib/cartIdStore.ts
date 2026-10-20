const STORAGE_KEY = 'babyin.cartId';

/**
 * The guest's cart id, remembered in localStorage so the cart survives a reload, and shared with
 * other tabs through the `storage` event. Storage can be unavailable (private mode): the cart then
 * lives for the session only.
 */
function read(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

let current = read();
const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

export const cartIdStore = {
  get: (): string | null => current,

  set: (cartId: string | null) => {
    current = cartId;
    try {
      if (cartId) window.localStorage.setItem(STORAGE_KEY, cartId);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Keep the in-memory id.
    }
    notify();
  },

  subscribe: (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      current = event.newValue;
      listener();
    };
    listeners.add(listener);
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  },
};

/** After payment the API turns the cart into the order: start the next visit with a new cart. */
export function forgetCart() {
  cartIdStore.set(null);
}
