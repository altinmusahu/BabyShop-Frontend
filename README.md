# babyin shop — storefront

Customer storefront for shop.babyin.ch: a React single-page app that talks to the .NET API in
`../BabyShop-Backend`. Rules for contributors (and for Claude Code) are in [CLAUDE.md](CLAUDE.md).

## Run it

Requires Node 24 and pnpm (`corepack enable`).

```sh
pnpm install
pnpm dev          # http://localhost:5173 → redirects to /fr
```

Development uses MSW mocks for the API by default (`.env.development`). To use the real API, start it
on port 5115 and create `.env.development.local` with `VITE_API_MOCKS=false`; Vite proxies `/api` to
`API_URL` (see `.env.example`).

The design system is at <http://localhost:5173/fr/styleguide> (development only).

## Scripts

| Script           | What it does                                                            |
| ---------------- | ----------------------------------------------------------------------- |
| `pnpm lint`      | ESLint, including the folder boundary rules                             |
| `pnpm typecheck` | TypeScript, no emit                                                     |
| `pnpm test`      | Vitest unit and component tests                                         |
| `pnpm test:e2e`  | Playwright (starts the dev server); refreshes `docs/screenshots/`       |
| `pnpm build`     | Production build in `dist/` (static files)                              |
| `pnpm api:gen`   | Regenerates `src/shared/api/schema.d.ts` from the running API's Swagger |
| `pnpm format`    | Prettier                                                                |

## Deploy

`pnpm build` produces static files. Serve `dist/` from the same origin as the API (for example from
ASP.NET's static files, or a reverse proxy that sends `/api/*` to .NET), and answer unknown paths with
`index.html` so client-side routes work on reload.
