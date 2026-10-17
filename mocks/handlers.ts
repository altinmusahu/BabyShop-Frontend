import { cartHandlers } from './handlers/cart';
import { catalogHandlers } from './handlers/catalog';
import { newsletterHandlers } from './handlers/newsletter';

/**
 * One handler per endpoint the storefront uses, written from the backend DTOs plus the fields
 * listed in docs/api-needs.md. `*` matches any origin, so the same handlers serve the browser
 * (same-origin /api) and tests.
 */
export const handlers = [...catalogHandlers, ...cartHandlers, ...newsletterHandlers];
