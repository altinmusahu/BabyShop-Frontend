# babyin shop — storefront rules

Customer storefront for shop.babyin.ch. React SPA (Vite) in front of the .NET API in
`../BabyShop-Backend`. French is the source language. Brand: "Petit bonheur" — bright, tender, reassuring.

Before every commit: `pnpm lint && pnpm typecheck && pnpm test`.

## Stack

Vite 8 · React 19 · TypeScript 6 strict · React Router 8 (data mode) · Tailwind CSS 4 (tokens in
`src/styles/globals.css`) · Radix UI (`radix-ui`, wrapped in `shared/ui` only) · TanStack Query 5 ·
React Hook Form + Zod 4 · openapi-fetch (types generated from the .NET Swagger) · use-intl (core of
next-intl, ICU messages) · Vitest + Testing Library + MSW 3 · Playwright.

TypeScript stays on 6.0.x and ESLint on 9.x until typescript-eslint / eslint-config support newer.

## Folders

```
src/
  main.tsx            Fonts, CSS, MSW in dev, render <App/>
  app/                Router, layouts, route pages. Thin: compose features, no business logic.
  features/<name>/    api/ components/ hooks/ schemas/ lib/ + index.ts (the only public entry)
  shared/
    ui/               Design system. Consumers import from '@/shared/ui' (index.ts) only.
    api/              schema.d.ts (generated), client.ts, errors.ts, queryClient.ts
    i18n/             config.ts, messages.ts, messages/{fr,de,it,en}.json
    lib/              Pure functions with tests (money, dates, sizes, tilt, validation, cn)
    config/env.ts     Env parsed with Zod, fails fast
  styles/globals.css  Tailwind import + @theme tokens + base layer
mocks/                MSW handlers + fixtures (real-looking Swiss data)
tests/                Vitest setup + render helper; tests/e2e = Playwright
```

Import rules (enforced by `eslint-plugin-boundaries`, see `eslint.config.js`):

- `app` → features (via `index.ts`) and shared. `features/x` → shared and other features via `index.ts`.
- `shared` never imports `features` or `app`. Radix is imported only inside `shared/ui`.
- Named exports only. Use `@/…` instead of `../../`. No hex colours in code: use tokens.

## Patterns

- **Routing:** every page lives under `/:locale` (`fr` default, `de`, `it`, `en`); the locale loader
  loads that language's messages. Pages export a named component; heavy or dev-only pages use `lazy`.
- **Data:** TanStack Query everywhere (`queryOptions` factories per feature in `features/x/api/`).
  Prefetch in route loaders with `queryClient.ensureQueryData` when a page needs data on first paint.
  Mutations invalidate exactly the keys they change; cart quantity changes are optimistic with rollback.
  Filters and pagination live in the URL search params. No Redux; Zustand only for truly global client state.
- **API:** `api` from `shared/api/client.ts` (typed paths), `unwrap()` throws `ApiError`. Regenerate
  types with `pnpm api:gen` (needs the API running on :5115) and commit `schema.d.ts`. `/api` is proxied
  by Vite in dev. Missing endpoints get an MSW handler in `mocks/handlers.ts` and a line in `docs/api-needs.md`.
- **Responses:** Swagger has no response schemas yet, so every response goes through
  `unwrapAs(zodSchema, request)` with a `zod/mini` schema in `features/x/api/schemas.ts`. Routes or
  parameters the backend lacks are typed in `shared/api/pending.ts` and called with `pendingApi`.
- **Loaders:** route loaders warm the cache with `queryClient.query(options).catch(…)` (never throw);
  components read the same data with `useQuery`. Import the app only after MSW has started (main.tsx).
- **URLs:** build every link with `shared/i18n/paths.ts`. Cross-feature UI is composed in `app/`
  (e.g. `ProductAddButton` = cart mutation + catalog size picker), never feature → feature cycles.
- **Errors:** only `userMessage()` in `shared/api/errors.ts` turns failures into text. A 400 shows the
  ProblemDetails `detail`; everything else a translated sentence. Never show status codes.
- **Money:** CHF, VAT included, decimals from the API. Format only with `formatChf()` → `CHF 24.90`,
  `CHF 1'249.00`. Never compute totals, discounts, VAT or voucher splits in the browser; the only allowed
  arithmetic is "CHF X left for free delivery" (`features/cart/lib/freeShipping.ts`).
- **Sizes:** age and size together, labels from the API's AgeRanges: `0–3 mois · 50/56`.
- **Forms:** one Zod schema per form in `features/x/schemas/`, built from `shared/lib/validation.ts`;
  errors are `forms.*` keys that `<Field>` translates. Inline errors, focus the first invalid field.
  Swiss postal code = 4 digits; phone accepts `+41`, `0041`, `0`.
- **Components:** typed props, no `any`, `cva` variants, `cn()` to merge, ≤150 lines per file
  (lint-enforced). No `useEffect` for derived state or data fetching.
- **Text:** every customer-facing string comes from `messages/*.json` (a test keeps the four in sync).
  Voice: a happy friend who has done this before, "vous", no exclamation stacks, no caps, no pressure.
- **A11y:** WCAG 2.2 AA; focus ring 3px Deep, 2px offset (global); keyboard reachable; reduced motion
  turns animations off (global); French alt text from the API.
- **Perf budget:** LCP < 2.0 s, CLS < 0.05, INP < 200 ms on 4G mobile. Lazy-load Stripe and dialogs.

## Design system

Tokens (only these exist; Tailwind's default palette, radii and shadows are reset):
papier `#FFFDF8` page · encre `#231A55` all text · pervenche `#806CFF` logo, text ≥44px · deep `#5A43E6`
primary button/links/focus (edge `#4A35C4`) · coeur `#C13EAE` heart/offers/badges · soleil `#FFD23F`
secondary button/bands (edge `#E9B92A`) · menthe, peche, ciel motifs · tint-soleil/menthe/peche/ciel/coeur
panels · line `#ECE8F7` hairlines · sapin `#1D7550` success text and progress · lilas `#F6F4FF`
quiet panels (sidebar, summaries).

Rules checked in review:

1. No purple backgrounds (Deep is for buttons, not sections).
2. One bright block per screen: at most one Soleil/Cœur/Deep surface larger than a button in view.
3. Text is always Encre, except white inside Deep buttons and Cœur badges (and the offer price in Cœur).

Type: Fredoka 500/600 display, Nunito 400 text / 700 buttons, labels / 800 prices. Scale tokens
`text-hero` 92→48, `text-title` 52→34, `text-heading` 23, `text-body` 17, `text-ui` 15, `text-small` 13.
Eyebrow utility: `eyebrow` + `text-deep` or `text-coeur`. Prices tabular.

Shape: buttons and chips round; cards `rounded-card` 20px; age cards `rounded-age` 16px. Chunky buttons
(4px bottom edge, lift on hover, press down). No drop shadows on cards.

Motifs (`shared/ui/motifs`): `Heart` (bullets, badges, wishlist, `flyHeart()` add-to-cart animation),
`Sun`, `Arch`; `Sticker` = product image with white die-cut edge and stable tilt per product id.
Logo: `<Logo>` (min 110px, clear space built in); never stretched, outlined, or on a photo without a white panel.

`/fr/styleguide` (dev only) shows every component in every state; `pnpm test:e2e` refreshes
`docs/screenshots/`.
