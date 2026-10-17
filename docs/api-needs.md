# API needs of the storefront

What the storefront calls on the .NET API (`../BabyShop-Backend`), so the backend implements exactly
that. Updated in every phase. Mocks for each endpoint live in `mocks/handlers.ts`.

## Endpoints in use

| Method | Path              | Status | Used by                                   |
| ------ | ----------------- | ------ | ----------------------------------------- |
| GET    | `/api/age-ranges` | Exists | API client test; age filters from Phase 1 |

## Requests that apply to every endpoint

1. **Declare response types in Swagger.** Minimal API handlers return `Results.Ok(result)`, so
   `swagger.json` has no response schemas and the generated `schema.d.ts` types every response as
   `unknown`. Switching to `TypedResults.Ok(result)` (or adding `.Produces<T>()`) fixes this with no
   behaviour change. Until then the storefront would need hand-written response types, which the brief
   forbids.
2. **Customer-facing error text.** For 400 the storefront shows ProblemDetails `detail` verbatim.
   Today these are English, developer-facing sentences (for example "Quantity must be above 0.").
   They need to be written for customers and localized from `Accept-Language` (fr, de, it, en).
3. **Localized age-range labels.** `AgeRanges.Label` is a single string; the shop needs it in four
   languages (for example a `language` query parameter, like products).
4. **Authentication transport.** The API issues a JWT for the `Authorization` header. The brief
   prefers first-party cookies through the same-origin `/api` proxy. To decide before Phase 3.

## Contract differences to settle before Phase 1

The brief's contract (section 8) and the current API differ; the storefront will follow whichever the
backend confirms:

| Brief                                                                     | Current API                                                                        |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `GET /api/catalog/categories?lang=`                                       | `GET /api/categories`                                                              |
| `GET /api/catalog/age-ranges`                                             | `GET /api/age-ranges`                                                              |
| `GET /api/catalog/products?category=&age=&sort=&page=&pageSize=&q=&lang=` | `GET /api/products?language=&categoryId=&page=&pageSize=` (no age, sort or search) |
| `GET /api/catalog/products/{slug}?lang=`                                  | `GET /api/products/{id}?language=` (no slugs)                                      |
| `GET /api/cart`, `/api/cart/items/{id}`                                   | `/api/carts/{id}`, `/api/carts/{id}/items/{itemId}`                                |
| `GET /api/me/orders`, `/api/me/vouchers`, …                               | `/api/orders`, `/api/vouchers`, `/api/users/me`, …                                 |

Missing entirely today: checkout quote and place, voucher attach, document upload, search, product
slugs and SEO fields per locale (`metaTitle`/`metaDescription` exist on translations), compare-at prices,
stock available per variant on the public product endpoint.
