// The server's own sign-in to the .NET API, for the calls only an administrator may make.

/** @param {{ apiOrigin: string, env: Record<string, string | undefined> }} options */
export function createShopSession({ apiOrigin, env }) {
  const email = env.API_ADMIN_EMAIL?.trim();
  const password = env.API_ADMIN_PASSWORD;
  let token = null;

  if (!email || !password) {
    console.warn(
      'Paid orders cannot be recorded: set API_ADMIN_EMAIL and API_ADMIN_PASSWORD (an administrator).',
    );
  }

  async function signIn() {
    const response = await fetch(new URL('/api/auth/login', apiOrigin), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`API sign-in answered ${response.status}`);
    // The token comes as the HttpOnly cookie the browser would get.
    const cookies = response.headers.getSetCookie();
    const value = cookies.map((cookie) => /^access_token=([^;]+)/.exec(cookie)?.[1]).find(Boolean);
    if (!value) throw new Error('API sign-in sent no access_token cookie');
    return value;
  }

  return {
    /** Headers that authenticate a call, signing in when needed. Empty without an account. */
    async headers({ renew = false } = {}) {
      if (!email || !password) return {};
      if (!token || renew) token = await signIn();
      return { authorization: `Bearer ${token}`, cookie: `access_token=${token}` };
    },
  };
}
