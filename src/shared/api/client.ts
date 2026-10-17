import createClient, { type ClientOptions } from 'openapi-fetch';
import { z } from 'zod/mini';
import { env } from '@/shared/config/env';
import { toApiError } from './errors';
import type { PendingPaths } from './pending';
import type { paths } from './schema';

const options: ClientOptions = {
  baseUrl: env.VITE_API_BASE_URL || window.location.origin,
  // Look fetch up on every call (not once at import) so MSW and other interceptors can patch it.
  fetch: (request) => globalThis.fetch(request),
};

/** Typed client for the .NET API. Paths, parameters and bodies come from `schema.d.ts`. */
export const api = createClient<paths>(options);

/**
 * Same API, for routes and parameters the backend does not have yet (see `pending.ts`).
 * Move each call to `api` when the backend ships it and `pnpm api:gen` picks it up.
 */
export const pendingApi = createClient<PendingPaths>(options);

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
