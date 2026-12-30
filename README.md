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

## Deploy

The app always calls `/api/…` on its own origin. In production `pnpm start` runs `server.mjs`
(Node built-ins only): it serves `dist/`, answers unknown paths with `index.html` so client-side
routes work on reload, and forwards `/api/*` (body, headers and `Set-Cookie`) to `API_URL`.

Why not call the API directly: on Railway the shop and the API are two `*.up.railway.app` hosts, and
`up.railway.app` is a public suffix, so browsers treat them as two different sites. The API's
`access_token` cookie (HttpOnly, SameSite=Lax) is then never sent on `fetch`, and every call after
sign-in answers 401. Through the proxy the cookie is first-party, as with the Vite proxy in
development. No CORS setup is needed.

Variables:

- `API_URL`: the API's origin (a trailing `/api` is ignored). Read by `server.mjs` **at start**, not
  at build time, so changing it only needs a restart. The server exits if it is missing.
- `PORT`: the port to listen on (default 3000; Railway sets it).
- `VITE_*`: read by Vite **at build time** and baked into the bundle; changing one needs a rebuild.

Payments (Payrexx), invoices and order e-mails are the .NET API's work. The shop only calls
`/api/orders/{id}/payment-session`, described in [docs/api-needs.md](docs/api-needs.md).

Railway uses [railway.json](railway.json): build with `pnpm build`, start with `pnpm start`, health
check on `/`. Locally:

```sh
pnpm build
API_URL=https://babyshop-backend-production.up.railway.app PORT=3000 pnpm start
```
