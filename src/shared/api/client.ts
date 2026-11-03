import createClient, { type ClientOptions, type Middleware } from 'openapi-fetch';
import { z } from 'zod/mini';
import { toApiError } from './errors';
import type { PendingPaths } from './pending';
import type { paths } from './schema';
import { sessionStore } from './session';

const options: ClientOptions = {
  // Always the shop's own origin: Vite (development) and server.mjs (production) forward /api to
  // the API. Calling the API host directly would be cross-site on Railway (`up.railway.app` is a
  // public suffix), and the browser never sends the SameSite=Lax `access_token` cookie there.
  baseUrl: window.location.origin,
  // The API keeps the sign-in in its HttpOnly `access_token` cookie: send it with every call.
  credentials: 'include',
};

/**
 * Sends the customer's language with every call, so ProblemDetails come back in their language.
 * A 401 means the sign-in cookie is gone or expired: forget the session, guarded pages redirect.
 */
const session: Middleware = {
  onRequest({ request }) {
    if (document.documentElement.lang) {
      request.headers.set('Accept-Language', document.documentElement.lang);
    }
    return request;
  },
  onResponse({ response }) {
    if (response.status === 401 && sessionStore.get()) sessionStore.set(null);
    return response;
  },
};

/** Typed client for the .NET API. Paths, parameters and bodies come from `schema.d.ts`. */
export const api = createClient<paths>(options);
api.use(session);

/**
 * Same API, for routes and parameters the backend does not have yet (see `pending.ts`).
 * Move each call to `api` when the backend ships it and `pnpm api:gen` picks it up.
 */
export const pendingApi = createClient<PendingPaths>(options);
pendingApi.use(session);

type FetchResult = { data?: unknown; error?: unknown; response: Response };

/** Resolves when the call succeeded and throws an `ApiError` otherwise (for TanStack Query). */
export async function unwrap(request: Promise<FetchResult>): Promise<unknown> {
  const { data, error, response } = await request;
  if (!response.ok) throw toApiError(response.status, error);
  return data;
}

/**
 * Like `unwrap`, and checks the body against a Zod schema. The Swagger document has no response
 * schemas yet, so this is where response types come from — and a contract drift fails loudly here
 * instead of deep inside a component.
 */
export async function unwrapAs<T extends z.ZodMiniType>(
  schema: T,
  request: Promise<FetchResult>,
): Promise<z.output<T>> {
  return schema.parse(await unwrap(request));
}
