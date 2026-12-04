// zod/mini: env parsing runs at start-up, so it stays out of the way of the first bundle.
import { z } from 'zod/mini';

/**
 * The `VITE_*` variables the bundle reads, fixed at build time. The API's address is not one of
 * them: the app always calls `/api` on its own origin, and `server.mjs` reads `API_URL` at start.
 */
const schema = z.object({
  /**
   * OAuth client id for "Sign in with Google" (`….apps.googleusercontent.com`, public). Without it
   * the Google button and One Tap are not shown.
   */
  VITE_GOOGLE_CLIENT_ID: z.optional(z.string()),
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
