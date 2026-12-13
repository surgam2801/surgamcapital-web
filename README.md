# Surgam Capital Web

Web app for Surgam Capital: Vite + React 19 + TypeScript (strict), react-router v7 (data router, SPA),
TanStack Query v5 + tRPC 11, plain CSS with custom properties, i18next (en / hi / mr), lucide-react icons,
vitest.

> Migrated from Expo Router + react-native-web. The old screens are in git history (commit `0e74ed5`)
> if you need to look at the previous UI while rebuilding pages.

## Running locally

The app talks to the tRPC API in the sibling repo `surgamcapital-api` (port 3000).

```bash
# 1. API (sibling folder)
cd ../surgamcapital-api && pnpm install && pnpm dev     # http://localhost:3000

# 2. Web
pnpm install
pnpm dev                                                # http://localhost:8081
```

### Environment variables

| name | needed | meaning |
| --- | --- | --- |
| `VITE_API_BASE_URL` | for deployed builds | API origin, e.g. `https://api.example.com`. If unset: `http://localhost:3000` when the page is on `localhost`/`127.0.0.1`; `https://3000-<id>...` when the page is on a `8081-<id>...` sandbox host; otherwise same origin (`/api/trpc`). |

Copy `.env.example` to `.env.local` to set it locally. `VITE_*` values are baked into the bundle at build time.

## Scripts

| command | what it does |
| --- | --- |
| `pnpm dev` | Vite dev server on port 8081 |
| `pnpm build` | type check (`pnpm check`) then `vite build` to `dist/` |
| `pnpm build:static` | `vite build` only (used by Vercel/Netlify, where the API repo is not checked out) |
| `pnpm preview` | serve `dist/` on port 8081 |
| `pnpm check` | TypeScript check (`scripts/typecheck.mjs`, see below) |
| `pnpm test` | vitest |
| `pnpm lint` | eslint (typescript-eslint + react-hooks) |

## Layout

```
index.html                 entry; inline script applies saved theme/lang before first paint
src/main.tsx, App.tsx      providers: theme, tRPC + React Query, router
src/router.tsx             all routes (lazy pages), legacy redirects, 404
src/pages/**               one file per route, default export (most are placeholders for now)
src/components/            layout (RootLayout), Placeholder, RouteError
src/lib/trpc.ts            tRPC client (httpBatchLink + superjson, bearer token, credentials: include)
src/lib/api-base.ts        API base URL resolution
src/lib/auth/              password + OTP sign-in: useAuth, RequireAuth, safe ?next= redirects, OTP step state
src/lib/mf/                investor token storage (localStorage `surgam_investor_token`), friendly API errors
src/shared/mf/             fund maths, copy, types SHARED WITH THE API (see below)
src/i18n/                  i18next setup, locales/{en,hi,mr}.json, language persisted in localStorage
src/theme/                 ThemeProvider: data-theme="light|dark|rose" on <html>, persisted, default = system
src/styles/tokens.css      design tokens per theme (placeholder values)
src/styles/base.css        reset, focus-visible ring, reduced motion
```

### Routes

`/`, `/explore` (+ `/explore/performance|nfo|return-analyzer|industry-analyzer|debt-analyzer|goal-planning|tax-harvesting`),
`/calculators`, `/calculators/:type`, `/education`, `/education/:slug`, `/funds`, `/funds/:code`, `/compare`, `/watchlist`,
`/invest`, `/mutual-funds`, `/mutual-funds/:way`, `/mutual-funds/top/:list`, `/login`, `/otp`, `/register`,
`/dashboard`, `/portfolio`, `/portfolio/:section` (dashboard and portfolio require sign-in), `/about`, `/contact`, `/privacy`,
`/terms`, `/risk`, `/faqs`, `/appearance`, `/language`, and a 404. Old URLs: `/sign-in` and `/oauth/callback` redirect to
`/login` (query string kept).

### Shared code with the API

`src/shared/mf/` must stay byte-identical to `surgamcapital-api/shared/mf/`. Change both copies together.
Tests for it live in `src/lib/mf/calc.test.ts` so the folder itself stays identical.

### API types

`src/lib/trpc.ts` does `import type { AppRouter } from "@/server/routers"`. `@/server/*` maps to
`../surgamcapital-api/server/*` (tsconfig.app.json and vite.config.ts), so keep the API repo checked out next to
this one, with its dependencies installed (`pnpm install` there), for type checks. It is a type-only import: no
server code ends up in the bundle, and `vite build` works without the API repo.

`pnpm check` runs `scripts/typecheck.mjs`, which is `tsc --noEmit` over both tsconfigs except that type errors
*inside the API repo's own files* are printed as warnings instead of failing the web check (the API has its own
`pnpm check`).

## Deploy

Static SPA in `dist/`. `vercel.json` and `netlify.toml` run `pnpm build:static`, publish `dist/`, and rewrite every
path to `/index.html`. Set `VITE_API_BASE_URL` in the host's environment settings, and allow the site origin in
the API's CORS config.
