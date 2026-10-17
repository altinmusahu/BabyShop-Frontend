import createClient from 'openapi-fetch';
import { env } from '@/shared/config/env';
import { toApiError } from './errors';
import type { paths } from './schema';

/** Typed client for the .NET API. Paths, parameters and bodies come from `schema.d.ts`. */
export const api = createClient<paths>({
  baseUrl: env.VITE_API_BASE_URL || window.location.origin,
  // Look fetch up on every call (not once at import) so MSW and other interceptors can patch it.
  fetch: (request) => globalThis.fetch(request),
});

type FetchResult<T> = { data?: T; error?: unknown; response: Response };

/** Returns the body of a successful call and throws an `ApiError` otherwise (for TanStack Query). */
export async function unwrap<T>(request: Promise<FetchResult<T>>): Promise<T> {
  const { data, error, response } = await request;
  if (!response.ok) throw toApiError(response.status, error);
  return data as T;
}
