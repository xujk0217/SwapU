# SwapU MVP Technical Handoff

SwapU 是面向台灣大學生的二手交易與校園資源交換平台。這個 repository 目前已完成 MVP 驗收範圍，包含 API、Web 使用者端、Web admin console、Expo mobile app、共享型別與測試工具。

MVP 目標是提供校園信箱驗證後的二手商品刊登、搜尋、收藏、聊天室、交易狀態操作、評價、通知與基本後台審核能力。產品範圍刻意排除付款、退款、押金、精準定位、外部搜尋引擎與 AI 功能。

## Current Status

- Implementation plan：`swapu-mvp-implementation` completed.
- Final verification：F1 Plan Compliance、F2 Code Quality、F3 Manual QA、F4 Scope Fidelity all approved.
- Root validation：`corepack pnpm lint && corepack pnpm typecheck && corepack pnpm test && corepack pnpm build` passed.
- API e2e：8 suites / 25 tests passed.
- Web Playwright e2e：8 tests passed, including mocked marketplace happy path.
- Mobile：15 suites / 41 tests passed; mobile typecheck and build passed.

## Product Scope

Implemented MVP capabilities:

- School email based account registration, verification, login, token lifecycle, and guarded app routes.
- Product listing, category browsing, PostgreSQL-backed search, product detail pages, product image upload, and listing state actions.
- Favorites for products and sellers.
- Chat list, chat room, and message posting flow.
- Transaction completion foundation with reserve/sell/complete actions.
- Review submission and public reputation summary foundation.
- Notifications list and read-state action.
- Report submission, moderation workflow, admin product/user actions, and audit logs.
- Web user experience, Web admin console, and Expo mobile entry/auth-aware experience.

Explicitly excluded from MVP scope:

- Payment, refund, payout, escrow, or deposit flows.
- Precise GPS, latitude/longitude user tracking, or address collection.
- Google/Apple OAuth login UI.
- Meilisearch, Elasticsearch, or external search services.
- AI/OpenAI features.
- Analytics dashboards such as DAU/MAU product analytics.

## Tech Stack

- Monorepo：pnpm workspace + TypeScript project references.
- API：NestJS + Prisma + PostgreSQL.
- Web：Next.js App Router + React + TailwindCSS + same-origin BFF route handlers under `apps/web/app/api`.
- Mobile：Expo Router + React Native.
- Shared packages：Zod contracts, ESLint/TypeScript/Prettier config, and shared test helpers.
- Local infra：PostgreSQL 16 + Redis 7 via Docker Compose.
- Tests：Jest/Vitest-style workspace tests, API e2e, Playwright Web e2e, and mobile unit/component/API tests.

## Workspace Layout

```text
apps/
  api/       NestJS API, Prisma schema, migrations, seeds, service modules, API tests
  web/       Next.js App Router Web app, BFF API routes, admin console, Playwright e2e
  mobile/    Expo Router React Native app, auth provider, mobile tests
packages/
  shared/      Shared Zod contracts and primitives
  config/      Shared ESLint, TypeScript, and Prettier config
  test-utils/  Shared test helpers
```

Root scripts orchestrate all workspaces through pnpm filters. App-level scripts are available in each `apps/*/package.json`.

## Architecture

SwapU is split into API, Web, Mobile, and shared packages.

The API owns domain behavior and persistence. It uses NestJS modules and Prisma models for users, schools, auth tokens, products, product images, categories, favorites, chats, messages, transactions, reviews, reports, notifications, admin actions, and audit logs.

The Web app uses Next.js App Router. Browser components call same-origin `/api/*` route handlers instead of calling the NestJS API directly. Those BFF routes centralize cookie/session forwarding and keep Web e2e tests deterministic through Playwright route mocks.

The Mobile app uses Expo Router. The root layout wraps the app in `AuthProvider`, and the landing screen changes actions based on authenticated state. Mobile shares the same domain model and API expectations as the Web MVP, but real Maestro mobile e2e automation is not yet available in this environment.

## Backend Details

The NestJS API covers the MVP domain modules:

- Auth：school email registration, email verification, login, current user lookup, access/refresh token lifecycle, and guards.
- Schools：school/domain data for allowed campus identity flows.
- Products：create/list/detail flows, category filtering, listing states, and product image metadata.
- Uploads：R2-compatible image upload service for product and chat images.
- Favorites：favorite/unfavorite product and seller flows.
- Chats：chat creation, chat list, message list, and message posting.
- Transactions：reserve, sell, complete, and review-related transaction foundation.
- Reviews：transaction review submission and user reputation read model.
- Notifications：notification listing and read-state update.
- Reports：report lifecycle for moderation.
- Admin：report resolution, product takedown/restore, user block/unblock, school/domain moderation, and audit logs.

Prisma is the persistence boundary. Local development expects PostgreSQL, and Redis is available in Docker Compose for infrastructure compatibility.

## Web Details

The Web app is under `apps/web/app` and uses zh-TW copy as the primary public-facing language.

Implemented user routes include:

- `/` landing page.
- `/auth/sign-up` registration.
- `/auth/sign-in` login.
- `/auth/verify` email verification.
- `/app` protected app home.
- `/app/products` product search and category filtering.
- `/app/products/new` product listing form with image upload support.
- `/app/products/[id]` product detail, favorite, and contact-seller flow.
- `/app/favorites` favorites list and removal flow.
- `/app/chats` chat list.
- `/app/chats/[id]` chat room.
- `/app/transactions` transaction action center and review form.
- `/app/notifications` notifications and read-state flow.
- `/app/profile` profile management.
- `/app/users/[id]` public seller profile and reviews.

Primary Web BFF routes include:

- `/api/auth/register`, `/api/auth/verify-email`, `/api/auth/login`, `/api/auth/me`.
- `/api/categories`.
- `/api/products`, `/api/products/[id]`, `/api/products/[id]/reserve`, `/api/products/[id]/sell`.
- `/api/upload/image?purpose=products`.
- `/api/favorites`, `/api/favorites/products/[id]`, `/api/favorites/sellers/[id]`.
- `/api/chats`, `/api/chats/[id]/messages`.
- `/api/transactions/[id]/complete`, `/api/transactions/[id]/reviews`.
- `/api/notifications`, `/api/notifications/[id]/read`.
- `/api/users/[id]`, `/api/users/[id]/reviews`.

The landing and mobile entry screens currently use a dark slate visual direction with cyan accents. The Web MVP prioritizes functional coverage and verification over production-level visual polish.

## Web Admin Details

The Web admin console is under `apps/web/app/admin`. It is a minimum operable admin surface rather than a full enterprise dashboard.

Implemented admin areas:

- Admin home with permission check.
- Reports list and moderation actions.
- Product takedown and restore from report context.
- User block and unblock from report context.
- School/domain moderation operations.
- Audit log viewer.

Admin client components call `GET /api/auth/me` first to determine whether the user has access, then call admin BFF routes such as:

- `/api/admin/reports`.
- `/api/admin/reports/[id]/resolve`.
- `/api/admin/products/[id]/takedown`.
- `/api/admin/products/[id]/restore`.
- `/api/admin/users/[id]/block`.
- `/api/admin/users/[id]/unblock`.
- `/api/admin/audit-logs`.

## Mobile Details

The mobile app is under `apps/mobile` and uses Expo Router.

Important files:

- `apps/mobile/app/_layout.tsx` wraps the app in `AuthProvider` and renders a headerless `Stack`.
- `apps/mobile/app/index.tsx` renders the public entry screen and changes CTA behavior based on auth state.

Mobile entry behavior:

- Unauthenticated users see login, registration, and verification links.
- Authenticated users see a welcome message and a button to enter the app area.
- Styling mirrors the Web MVP direction with dark background and cyan accent color.

Validation status:

- Mobile tests passed: 15 suites / 41 tests.
- Mobile typecheck passed.
- Mobile build passed.
- `test:e2e:mobile` is currently a placeholder script; real Maestro scenarios still require the Maestro CLI.

## End-to-End Coverage

Web Playwright tests live in `apps/web/e2e`.

The main marketplace happy path test mocks same-origin BFF API routes and covers:

1. Registration.
2. Email verification.
3. Login request.
4. Product search.
5. Category filtering.
6. Product detail view.
7. Favorite product.
8. Start seller chat.
9. Create listing.
10. Reserve product.
11. Complete transaction.
12. Submit review.

The e2e suite also checks public/auth entry points, protected marketplace pages, product image upload copy, responsive landing page widths, and forbidden-scope copy absence.

Forbidden-scope guardrails assert that MVP pages do not expose copy or UI for payment/refund/deposit, GPS/address, Google/Apple OAuth, Meilisearch/Elasticsearch, or AI features.

## Local Development

Requirements:

- Node.js `>=20.11.0`.
- pnpm `>=9.0.0` through Corepack.
- Docker, if running local PostgreSQL and Redis through Docker Compose.

Install dependencies:

```bash
corepack pnpm install
```

Start local infrastructure:

```bash
docker compose up -d postgres redis
```

Run database migrations and seeds:

```bash
corepack pnpm db:migrate
corepack pnpm db:seed
```

Run all app dev servers in parallel:

```bash
corepack pnpm dev
```

Run individual apps:

```bash
corepack pnpm --filter @swapu/api dev
corepack pnpm --filter @swapu/web dev
corepack pnpm --filter @swapu/mobile dev
```

Run local smoke check:

```bash
corepack pnpm smoke:local
```

PostgreSQL `5432` and Redis `6379` are exposed locally by Docker Compose for development tooling. Do not commit real `.env` secrets.

## Validation Commands

Root quality gate:

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

Combined root gate used during final validation:

```bash
corepack pnpm lint && corepack pnpm typecheck && corepack pnpm test && corepack pnpm build
```

API e2e:

```bash
corepack pnpm test:e2e:api
```

Web Playwright e2e:

```bash
corepack pnpm test:e2e:web
```

Mobile e2e placeholder:

```bash
corepack pnpm test:e2e:mobile
```

Mobile focused checks:

```bash
corepack pnpm --filter @swapu/mobile test
corepack pnpm --filter @swapu/mobile typecheck
corepack pnpm --filter @swapu/mobile build
```

Web focused checks:

```bash
corepack pnpm --filter @swapu/web test:e2e
corepack pnpm --filter @swapu/web build
```

Note: final validation warmed the Web build before the full root chain because Web typecheck can reference stale `.next/types` before Next regenerates generated types.

## Known Environment Limitations

The final MVP validation passed the available CLI gates, but these environment/tooling limitations were documented:

- Docker daemon was unavailable in the validation environment, so Docker-backed local smoke validation could not be completed there.
- `typescript-language-server` was unavailable, so LSP diagnostics could not run; CLI lint/typecheck/test/build passed instead.
- Maestro CLI was unavailable, so real mobile e2e automation could not run; the current mobile e2e script is a placeholder.
- Web e2e protected-page tests intentionally use fake cookies and route mocks. When no live API is running, Next dev server can log expected `ECONNREFUSED` messages while tests still pass deterministic UI assertions.

## Release Notes

This repository is ready as an MVP implementation handoff, not as a fully deployed production release. Before production launch, complete environment provisioning, real deployment configuration, real mobile e2e scenarios, live API/Web smoke testing, and secret management review.
