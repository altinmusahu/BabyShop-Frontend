# API needs of the storefront

What the storefront calls on the .NET API (`../BabyShop-Backend`), so the backend implements exactly
that. Updated in every phase. Routes and parameters that do not exist yet are typed in
`src/shared/api/pending.ts`.

## Endpoints in use

| Method | Path                                                                           | Status                              | Used by                                          |
| ------ | ------------------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------ |
| GET    | `/api/age-ranges`                                                              | Exists                              | Age cards, product eyebrows, size picker         |
| GET    | `/api/categories?language=`                                                    | Exists, needs fields (below)        | Header, footer, category bubbles, chips          |
| GET    | `/api/products?language=&categoryId=&ageRange=&pageSize=`                      | Exists, needs `ageRange` and fields | Home grid                                        |
| GET    | `/api/products/{id}?language=`                                                 | Exists                              | Size picker (variants, `available`)              |
| GET    | `/api/shipping-methods?language=`                                              | Exists                              | Free-delivery threshold (ribbon, promises, cart) |
| POST   | `/api/carts` `{ userId: null, anonymousId }` → `{ id }`                        | Exists                              | First add to cart                                |
| GET    | `/api/carts/{id}?language=`                                                    | Exists, needs `imageUrl` per line   | Cart sheet, header count                         |
| POST   | `/api/carts/{id}/items` `{ productVariantId, quantity, giftListItemId }` → 204 | Exists                              | Add to cart                                      |
| PATCH  | `/api/carts/{id}/items/{itemId}` `{ quantity }` → 204                          | **Missing**                         | Quantity stepper in the cart                     |
| DELETE | `/api/carts/{id}/items/{itemId}` → 204                                         | Exists                              | Remove a line                                    |
| POST   | `/api/newsletter` `{ email, language }` → 204                                  | **Missing**                         | Welcome offer sign-up                            |

### Fields to add

- **Category** (`CategoryTanslationsResponseDto`): `slug`, `imageUrl` (the bubble illustration),
  `sortOrder`.
- **Product list item** (`ProductListItemResponseDto`): `slug`, `primaryImageAlt` (French alt text),
  `compareAtPrice` (usual price when on offer), `ageRangeIds` (ages the product suits), `available`
  (sum over variants), `defaultVariantId`, `variantCount` (1 → add straight away, more → size picker).
- **Product list filter**: `ageRange` (age range code, e.g. `0-3`).
- **Cart line** (`CartItemResponseDto`): `imageUrl`.

A 400 when adding more than the stock allows should say so in `detail`, for customers
(for example "Il n’en reste plus assez en stock pour en ajouter un de plus.").

## Phase 1: missing routes and parameters

All of these are typed in `src/shared/api/pending.ts` and called with `pendingApi`. Money is always computed by the API; the storefront only formats it.

| Method       | Path                                                                        | Used by                                                                                    |
| ------------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| GET          | `/api/products` (extra filters, below)                                      | Category listing, favourites (`ids`), "goes well with" (`relatedTo`), cart upsell          |
| GET          | `/api/products/by-slug/{slug}?language=`                                    | Product page (variants, images, care, `sizeGuide`)                                         |
| GET          | `/api/categories/by-slug/{slug}?language=`                                  | Category hero, sub-categories, advice block                                                |
| GET          | `/api/search?language=&q=`                                                  | Search page: products, categories, journal, `suggestion` ("did you mean")                  |
| POST         | `/api/variants/{variantId}/stock-alerts` `{ email }`                        | "Tell me when it's back" on a sold-out size                                                |
| GET          | `/api/carts/{id}/quote?language=&shippingMethodId=`                         | Cart and checkout totals: subtotal, discount, shipping, gift wrap, total, VAT              |
| PUT / DELETE | `/api/carts/{id}/coupon` `{ code }`                                         | Promotion code field (400 `detail` for an unknown or expired code)                         |
| PUT          | `/api/carts/{id}/gift-wrap` `{ enabled }`                                   | Gift-wrap option in the cart                                                               |
| POST         | `/api/auth/forgot-password` `{ email, language }`                           | Forgot password (always 204, never reveals whether the address exists)                     |
| POST         | `/api/auth/reset-password` `{ token, password }`                            | Reset link from the e-mail                                                                 |
| GET          | `/api/auth/external/{provider}?returnUrl=`                                  | Apple sign-in button                                                                       |
| POST         | `/api/auth/google` `{ credential, preferredLanguage }` → `{ userId, role }` | "Sign in with Google" button and One Tap (Google ID token; sets the `access_token` cookie) |
| PUT / DELETE | `/api/users/me`                                                             | Profile form, account deletion                                                             |
| GET / PUT    | `/api/users/me/preferences`                                                 | Notification switches (newsletter, age tips, stock alerts, delivery SMS)                   |
| PUT / DELETE | `/api/users/{id}/addresses/{addressId}` (+ `/default`)                      | Address book                                                                               |
| PUT          | `/api/users/{id}/children/{childId}`                                        | Children in the profile (nickname, due date, birth date)                                   |
| GET          | `/api/orders/by-number/{orderNumber}?language=`                             | Order detail page (`/compte/commandes/10248`)                                              |
| POST         | `/api/orders/lookup` `{ orderNumber, emailOrPostalCode }`                   | Guest tracking form                                                                        |
| GET          | `/api/orders/tracking/{orderNumber}?language=&code=`                        | Tracking timeline (Swiss Post events)                                                      |
| POST         | `/api/orders` (extra fields, below)                                         | Place order at the payment step                                                            |
| POST         | `/api/orders/{id}/payment-session` `{ method, voucherCode, returnUrl }`     | Answered by `server/payments.mjs` (Payrexx), see below                                     |
| GET          | `/api/orders/{id}/invoice?language=`                                        | "Download invoice" (PDF)                                                                   |
| POST         | `/api/returns/quote` `{ orderId, items, returnMethod }`                     | Refund amount shown before confirming a return                                             |
| GET / POST   | `/api/returns` (`userId`; `returnMethod`, `resolution`)                     | Returns list and new-return form                                                           |
| POST         | `/api/gift-lists` (extra fields, below)                                     | Birth-list wizard                                                                          |
| GET          | `/api/gift-lists/search?q=`                                                 | "Find a list" by parents' names                                                            |
| POST         | `/api/gift-lists/shared/{shareCode}/contributions`                          | Contribution to a shared list                                                              |
| GET          | `/api/journal?language=&topic=`, `/api/journal/{slug}`                      | Journal and articles                                                                       |
| POST         | `/api/contact` (multipart with an optional photo)                           | Contact form                                                                               |

### Extra parameters and fields

- **Product list filters**: `category`, `subcategory` (slugs), `ages`, `sizes`, `colors`,
  `materials` (comma lists), `maxPrice`, `inStock`, `isNew`, `onSale`, `sort`
  (`pertinence | nouveautes | prix-asc | prix-desc`), `ids`, `relatedTo`, `recommendedForCart`,
  `page`. The response needs `totalCount` and `facets` (sizes, colours, materials and price range
  with counts for the current filters).
- **Product detail**: `images[]` with alt text, `colors[]` (`code`, `name`, swatch token), per-variant
  `color`, `size`, `ageRangeId`, `available`, `rating` and `reviewCount` (the reviews themselves
  already come from `/api/products/{productId}/reviews`).
- **Place order**: `paymentMethod` (`Twint | Card | PostFinance | Invoice`), `newsletter`, the
  gift-wrap choice taken from the cart.
- **Payments** (`server/payments.mjs`): `Payrexx` in the `PaymentProvider` enum (stored as `Manual`
  until then, with `providerPaymentId` = `payrexx:<gateway id>`). `GET /api/payments?orderId=` must
  return `id`, `status` and `providerPaymentId`; setting a payment to `Captured` must set the order's
  `paymentStatus` to `Paid`. `POST /api/payments` and `PUT /api/payments/{id}/status` must only accept
  this server and administrators.
- **Gift list**: `parentNames[]`, `babyName`, `theme`, `deliveryPreference`
  (`asOffered | beforeDueDate`), `shippingAddressId`.
- **Voucher**: gift cards (`CADEAU-…`) are entered in the same promotion field; the quote returns
  the part paid by the voucher.

## Requests that apply to every endpoint

1. **Declare response types in Swagger.** Minimal API handlers return `Results.Ok(result)`, so
   `swagger.json` has no response schemas. Until `TypedResults.Ok(result)` (or `.Produces<T>()`) is
   used, the storefront checks every response with a Zod schema (`features/*/api/schemas.ts`).
2. **Customer-facing error text.** For 400 the storefront shows ProblemDetails `detail` verbatim.
   Today these are English, developer-facing sentences. They need to be written for customers and
   localized from `Accept-Language` (fr, de, it, en).
3. **Localized age-range labels.** `AgeRanges.Label` is a single string; the shop needs it in four
   languages.
4. **Authentication transport.** The API issues a JWT for the `Authorization` header. The brief
   prefers first-party cookies through the same-origin `/api` proxy. To decide before Phase 3.

## Contract differences still open

The brief's contract (section 8) uses `/api/catalog/…`, slugs and `/api/me/…`; the storefront now
follows the real routes above. The Phase 1 table lists what is still missing; document upload
(insurance) is not used by the storefront yet.
