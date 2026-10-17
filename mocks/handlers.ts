import { HttpResponse, http } from 'msw';
import { ageRanges } from './fixtures/ageRanges';

/**
 * One handler per endpoint the storefront uses, written from the backend contract
 * (see docs/api-needs.md). `*` matches any origin, so the same handlers serve the browser
 * (same-origin /api) and tests.
 */
export const handlers = [http.get('*/api/age-ranges', () => HttpResponse.json(ageRanges))];
