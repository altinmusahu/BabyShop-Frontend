// zod/mini: env parsing runs at start-up, so it stays out of the way of the first bundle.
import { z } from 'zod/mini';

const schema = z.object({
  /** Origin of the .NET API. Empty means same origin (`/api`, proxied in development). */
  VITE_API_BASE_URL: z._default(z.union([z.literal(''), z.httpUrl()]), ''),
  /** Answer `/api/*` with MSW mocks in the browser. Ignored in production builds. */
  VITE_API_MOCKS: z.pipe(
    z._default(z.enum(['true', 'false']), 'false'),
    z.transform((value) => value === 'true'),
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
