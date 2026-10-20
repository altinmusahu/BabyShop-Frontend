import { accountHandlers } from './handlers/account';
import { authHandlers } from './handlers/auth';
import { cartHandlers } from './handlers/cart';
import { catalogHandlers } from './handlers/catalog';
import { contentHandlers } from './handlers/content';
import { giftListHandlers } from './handlers/giftLists';
import { newsletterHandlers } from './handlers/newsletter';
import { orderHandlers } from './handlers/orders';
import { returnHandlers } from './handlers/returns';

/**
 * One handler per endpoint the storefront uses, written from the backend DTOs plus the fields
 * listed in docs/api-needs.md. `*` matches any origin, so the same handlers serve the browser
 * (same-origin /api) and tests. Demo account: sara.meier@exemple.ch / petitbonheur.
 */
export const handlers = [
  ...catalogHandlers,
  ...cartHandlers,
  ...authHandlers,
  ...accountHandlers,
  ...orderHandlers,
  ...returnHandlers,
  ...giftListHandlers,
  ...contentHandlers,
  ...newsletterHandlers,
];
