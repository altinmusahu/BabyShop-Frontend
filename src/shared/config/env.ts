// zod/mini: env parsing runs at start-up, so it stays out of the way of the first bundle.
import { z } from 'zod/mini';

const schema = z.object({
  /**
   * Origin of the .NET API. Empty means same origin (`/api`, proxied in development). Request
   * paths already start with `/api`, so a trailing `/api` or slash here is dropped.
   */
  API_URL: z.pipe(
    // Not `z.httpUrl()`: its domain check rejects `localhost`, the API's development address.
    z._default(z.union([z.literal(''), z.url({ protocol: /^https?$/ })]), ''),
    z.transform((url) => url.replace(/\/+$/, '').replace(/\/api$/, '')),
  ),
});

export type Env = z.output<typeof schema>;

/** Throws at start-up, with every problem listed, when a variable is missing or malformed. */
export function parseEnv(source: Record<string, unknown>): Env {
  const result = schema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const env = parseEnv(import.meta.env);
