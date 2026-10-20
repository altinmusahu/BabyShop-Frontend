const STORAGE_KEY = 'babyin.session';

/** LoginResponseDto, kept so the customer stays signed in across reloads and tabs. */
export type Session = { accessToken: string; expiresAt: string; userId: string };

function isSession(value: unknown): value is Session {
  return (
    typeof value === 'object' &&
    value !== null &&
    'accessToken' in value &&
    'expiresAt' in value &&
    'userId' in value &&
    typeof value.accessToken === 'string' &&
    typeof value.expiresAt === 'string' &&
    typeof value.userId === 'string'
  );
}

function parse(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return isSession(value) ? value : null;
  } catch {
    return null;
  }
}

/** Storage can be unavailable (private mode, blocked site data): never let that throw. */
function safely<T>(run: () => T, fallback: T): T {
  try {
    return run();
  } catch {
    return fallback;
  }
}

function read(): Session | null {
  return (
    safely(() => parse(window.localStorage.getItem(STORAGE_KEY)), null) ??
    safely(() => parse(window.sessionStorage.getItem(STORAGE_KEY)), null)
  );
}

const isExpired = (session: Session) => Date.parse(session.expiresAt) <= Date.now();

let current = read();
const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

/**
 * The signed-in customer's access token (JWT). "Rester connectée" keeps it in localStorage
 * (shared with other tabs); otherwise it lasts for the tab, in sessionStorage. The API client
 * sends it as `Authorization: Bearer …` and forgets it on a 401 or once it has expired.
 */
export const sessionStore = {
  get: (): Session | null => {
    if (current && isExpired(current)) sessionStore.set(null);
    return current;
  },

  set: (session: Session | null, { remember = true }: { remember?: boolean } = {}) => {
    if (session === current) return;
    current = session;
    safely(() => {
      window.localStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.removeItem(STORAGE_KEY);
      if (session) {
        const storage = remember ? window.localStorage : window.sessionStorage;
        storage.setItem(STORAGE_KEY, JSON.stringify(session));
      }
    }, undefined);
    notify();
  },

  subscribe: (listener: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      current = parse(event.newValue);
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
