# babyin shop — storefront

Customer storefront for babyin.shop: a React single-page app that talks to the .NET API in
`../BabyShop-Backend`. Rules for contributors (and for Claude Code) are in [CLAUDE.md](CLAUDE.md).

## Run it

Requires Node 24 and pnpm (`corepack enable`).

```sh
pnpm install
pnpm dev          # http://localhost:5173 → redirects to /fr
```

In development the browser calls `/api/…` on `localhost:5173` and Vite forwards it to `API_URL` in
`.env` (the API's origin, for example `https://babyshop-backend-production.up.railway.app`; a trailing
`/api` is ignored). Without `API_URL` it uses a local API on port 5115.

The design system is at <http://localhost:5173/fr/styleguide> (development only).

## Scripts

| Script           | What it does                                                            |
| ---------------- | ----------------------------------------------------------------------- |
| `pnpm lint`      | ESLint, including the folder boundary rules                             |
| `pnpm typecheck` | TypeScript, no emit                                                     |
| `pnpm build`     | Production build in `dist/` (static files)                              |
| `pnpm start`     | Production server (`server.mjs`): serves `dist/`, forwards `/api/*`     |
| `pnpm api:gen`   | Regenerates `src/shared/api/schema.d.ts` from the running API's Swagger |
| `pnpm format`    | Prettier                                                                |

`node --env-file=.env scripts/add-shipping-methods.mjs` adds the delivery methods to the API (it asks
before adding anything). Checkout needs at least one.

## Deploy

The app always calls `/api/…` on its own origin. In production `pnpm start` runs `server.mjs`
(Node built-ins, and pdfkit for invoices): it serves `dist/`, answers unknown paths with `index.html` so client-side
routes work on reload, and forwards `/api/*` (body, headers and `Set-Cookie`) to `API_URL`.

Why not call the API directly: on Railway the shop and the API are two `*.up.railway.app` hosts, and
`up.railway.app` is a public suffix, so browsers treat them as two different sites. The API's
`access_token` cookie (HttpOnly, SameSite=Lax) is then never sent on `fetch`, and every call after
sign-in answers 401. Through the proxy the cookie is first-party, as with the Vite proxy in
development. No CORS setup is needed.

Variables:

- `API_URL`: the API's origin (a trailing `/api` is ignored). Read by `server.mjs` **at start**, not
  at build time, so changing it only needs a restart. The server exits if it is missing.
- `PAYREXX_INSTANCE`, `PAYREXX_API_KEY`, `PAYREXX_WEBHOOK_SECRET`: online payment, see below. Also read
  at start. Never prefix them with `VITE_`: that would publish the key in the bundle.
- `PORT`: the port to listen on (default 3000; Railway sets it).
- `VITE_*`: read by Vite **at build time** and baked into the bundle; changing one needs a rebuild.

### Payments (Payrexx)

[server/payments.mjs](server/payments.mjs) takes the payments, on the server (`server.mjs`, and the
Vite server in development with the same variables in `.env`). It creates a Payrexx Gateway for the
order's total, sends the customer to Payrexx's page, and records the payment in the .NET API.

| Variable                 | Value                                                                       |
| ------------------------ | --------------------------------------------------------------------------- |
| `PAYREXX_INSTANCE`       | The account's name: `babyin` for `babyin.payrexx.com` (either form works)   |
| `PAYREXX_API_KEY`        | The API secret                                                              |
| `PAYREXX_WEBHOOK_SECRET` | Optional: the webhook's signing key. When set, unsigned webhooks get a 401. |

Without the first two, payments are off and `/payment-session` goes to the .NET API like any other call.

Webhook, in Payrexx under "Webhooks": `https://<shop domain>/api/payments/webhooks/payrexx`, type JSON,
with retries on. It covers customers who pay and never come back to the shop. Its content is not
trusted: the server asks Payrexx for the payment's status before recording anything.

Enable TWINT, Visa, Mastercard, American Express, Apple Pay and PostFinance Pay in the Payrexx account;
ones it does not have are left out. In Payrexx's test mode, TWINT and PostFinance payments are confirmed
as soon as the page opens. `Invoice` and `GiftCard` are not paid through Payrexx.

Payments are recorded in the .NET API by an administrator account, kept for this server:
`API_ADMIN_EMAIL` and `API_ADMIN_PASSWORD`. Without it customers can pay, but orders stay unpaid in the
API and no e-mail goes out.

### Order e-mails (Resend)

When a payment is first recorded, [server/emails](server/emails) sends the customer two e-mails in the
order's language: the invoice (with a PDF) and a thank-you. The seller's details are in
[company.mjs](server/emails/company.mjs), the words in [texts.mjs](server/emails/texts.mjs).

| Variable         | Value                                                                             |
| ---------------- | --------------------------------------------------------------------------------- |
| `RESEND_API_KEY` | A Resend key with sending access. Without it no e-mail is sent.                   |
| `EMAIL_FROM`     | Optional, default `babyin <info@babyin.shop>`. Its domain must be verified there. |
| `SHOP_URL`       | Optional, default `https://babyin.shop`: where the button in the thank-you leads. |

To look at an order's e-mails, or send them again, see
[send-order-emails.mjs](scripts/send-order-emails.mjs).

Railway uses [railway.json](railway.json): build with `pnpm build`, start with `pnpm start`, health
check on `/`. Locally:

```sh
pnpm build
API_URL=https://babyshop-backend-production.up.railway.app PORT=3000 pnpm start
```
