import { sessionStore } from './session';

const session = (hoursAhead: number) => ({
  accessToken: 'token',
  userId: 'user-1',
  expiresAt: new Date(Date.now() + hoursAhead * 3_600_000).toISOString(),
});

describe('sessionStore', () => {
  afterEach(() => {
    sessionStore.set(null);
  });

  it('remembers the session in localStorage by default', () => {
    sessionStore.set(session(2));
    expect(sessionStore.get()?.userId).toBe('user-1');
    expect(window.localStorage.getItem('babyin.session')).toContain('user-1');
  });

  it('keeps it for the tab only when asked not to remember', () => {
    sessionStore.set(session(2), { remember: false });
    expect(window.localStorage.getItem('babyin.session')).toBeNull();
    expect(window.sessionStorage.getItem('babyin.session')).toContain('user-1');
  });

  it('forgets an expired session', () => {
    sessionStore.set(session(-1));
    expect(sessionStore.get()).toBeNull();
    expect(window.localStorage.getItem('babyin.session')).toBeNull();
  });

  it('tells subscribers', () => {
    const listener = vi.fn();
    const unsubscribe = sessionStore.subscribe(listener);
    sessionStore.set(session(2));
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });
});
