# API needs of the storefront

What the storefront calls on the .NET API (`../BabyShop-Backend`), so the backend implements exactly
that. Updated in every phase. Mocks for each endpoint live in `mocks/handlers/`; routes and parameters
that do not exist yet are typed in `src/shared/api/pending.ts`.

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
(the mock answers "Il n’en reste plus assez en stock pour en ajouter un de plus.").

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
follows the real routes above. Still missing entirely: product by slug, search, checkout quote and
place, voucher attach, document upload.
