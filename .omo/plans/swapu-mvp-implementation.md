# SwapU 6-Month MVP Implementation Plan

## TL;DR
> **Summary**: Build SwapU from an empty repository into a production-leaning Taiwan university marketplace MVP with Next.js Web, Expo React Native App, NestJS API, PostgreSQL, Redis, Socket.IO, R2 image storage, CI, staging/production deployment, and agent-executed verification.
> **Deliverables**:
> - TypeScript monorepo with `apps/web`, `apps/mobile`, `apps/api`, and shared packages.
> - School-email verification, auth, profiles, listings, images, PostgreSQL search, favorites, chat, transaction completion, review/report/notification foundations, and minimum admin.
> - CI, tests, Docker/local dev, deployment configs, and evidence artifacts.
> **Effort**: XL
> **Parallel**: YES - 11 dependency-safe implementation waves + final verification wave
> **Critical Path**: Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Task 7 → Task 8 → Task 10 → Tasks 11/13/14 → Task 15 → Final Verification

## Context
### Original Request
User provided `SwapU 規格書 v1.0` for a Taiwan university student second-hand trading and campus resource exchange platform and asked to evaluate the spec and plan how to implement each project.

### Interview Summary
- First plan target: executable MVP implementation plan.
- MVP duration/quality target: 6-month complete MVP.
- Surface area: Web + Mobile both implement full MVP capabilities.
- Web: Next.js App Router, React, TypeScript, TailwindCSS.
- Mobile: React Native with Expo Router.
- Backend: NestJS, PostgreSQL, Redis, Socket.IO.
- Search: PostgreSQL-first; no Meilisearch/Elasticsearch in MVP.
- Storage: Cloudflare R2/S3-compatible storage.
- Deployment: Vercel for Web, Railway-class hosting for API/PostgreSQL/Redis, EAS for mobile.
- Testing: TDD for API/domain/shared packages; Web/Mobile use component tests before e2e implementation; every task must include agent-executed QA and evidence.
- Auth: email/password + school email verification; OAuth architecture reserved, Google/Apple not fully implemented.
- Phase 2 foundations: review/report/notification backend foundations included; user-facing UX is limited to the screens/actions explicitly named in this plan.
- Payments: excluded completely.
- Location: school-coordinate distance only; no precise user GPS/address.
- Admin: minimum operable admin for user blocking, product takedown, report review, school/domain management.
- Transaction: seller selects buyer, buyer confirms completion, eligible parties can review.
- Chat: text, image, quick replies, product cards.

### Metis Review (gaps addressed)
- Fixed launch school set: seed schools from v1.0 (`ntpu.edu.tw`, `ntu.edu.tw`, `ncku.edu.tw`, `ncu.edu.tw`, `nycu.edu.tw`) plus documented subdomains.
- Fixed localization: zh-TW only for MVP.
- Fixed moderation: single `ADMIN` role plus admin audit logs.
- Fixed listing state machine and review eligibility.
- Fixed image limits: listing max 10 images; chat max 1 image per image message; JPG/PNG/WEBP; 5MB/image.
- Fixed notification scope: persisted in-app notifications + device-token readiness; full production push reliability excluded.
- Fixed search filters/sorts and anti-scope-creep guardrails.

## Work Objectives
### Core Objective
Deliver a verified greenfield MVP implementation that supports trusted university-student marketplace flows across Web and Mobile without payments or precise GPS.

### Deliverables
- Monorepo scaffold, shared TypeScript contracts, lint/typecheck/test/CI.
- NestJS API with auth, domain verification, products, search, favorites, chat, transactions, reviews, reports, notifications, admin, uploads.
- Next.js Web UI for all MVP user flows and minimum admin.
- Expo Mobile app for all MVP user flows.
- PostgreSQL schema/migrations/seeds and Redis-backed realtime/cache infrastructure.
- Deployment/local-dev configs and evidence artifacts.

### Definition of Done (verifiable conditions with commands)
- `pnpm install --frozen-lockfile` succeeds.
- `pnpm lint` succeeds.
- `pnpm typecheck` succeeds.
- `pnpm test` succeeds for API/Web/shared/Mobile unit/integration tests.
- `pnpm test:e2e:web` succeeds for Playwright critical Web flows.
- `pnpm test:e2e:api` succeeds for API Supertest flows.
- `pnpm test:e2e:mobile` or `pnpm mobile:maestro:test` succeeds for critical mobile flows, or records simulator evidence if CI device farm unavailable.
- `docker compose up -d` starts PostgreSQL/Redis/API/Web-compatible local services.
- API `/health` returns healthy with DB/Redis checks.
- Web preview deploy and API staging deploy smoke tests pass.
- Evidence files exist under `.omo/evidence/` for every task and final verification.

### Must Have
- School email verification is required before listing, chatting, favoriting, or transaction actions.
- Domain matching supports exact and subdomain matches for seeded school domains.
- Listings never expose precise GPS/address.
- Search excludes `delisted`, `sold`, `completed`, and admin-taken-down products by default.
- Chat rooms are only accessible by product seller and interested buyer.
- Review creation requires completed transaction and one review per party.
- Admin actions require `ADMIN` and create audit logs.

### Must NOT Have
- No platform-managed payment, escrow, checkout, refund, payout, fee, or dispute state.
- No precise user GPS/address fields in schema, API, UI, analytics, logs, or evidence.
- No English localization requirement.
- No multi-role RBAC beyond `ADMIN`.
- No auto-moderation/AI Phase 3 work.
- No Meilisearch/Elasticsearch.
- No partial Google/Apple OAuth user-facing flow.

## Verification Strategy
> ZERO HUMAN INTERVENTION - all verification is agent-executed.
- Test decision: API/domain/shared packages use RED-GREEN-REFACTOR TDD with Jest/Supertest; Web uses Vitest/RTL component tests plus Playwright e2e; Expo uses Jest/RNTL plus Maestro; PostgreSQL migration/seed tests required.
- QA policy: Every task has agent-executed happy + failure/edge scenario.
- Evidence: `.omo/evidence/task-{N}-{slug}.{ext}` and `.omo/evidence/final-{N}-{slug}.{ext}`.

## Execution Strategy
### Parallel Execution Waves
> Target: 5-8 tasks per wave. This greenfield plan uses lower wave counts for dependency clarity; tasks are intentionally large 6-month work packages but each includes concrete verification.

Wave 1: Task 1 foundation scaffold.
Wave 2: Task 2 database/domain model.
Wave 3: Task 3 auth/school verification.
Wave 4: Task 4 upload/storage.
Wave 5: Task 5 product/catalog/search.
Wave 6: Tasks 6 profiles/favorites and 7 chat/realtime in parallel.
Wave 7: Task 8 transactions/reviews.
Wave 8: Tasks 9 reports/admin API and 10 notifications in parallel.
Wave 9: Tasks 11 Web user app, 13 Mobile user app, and 14 deployment/CI hardening in parallel.
Wave 10: Task 12 Web admin console.
Wave 11: Task 15 end-to-end integration stabilization.

### Dependency Matrix (full, all tasks)
| Task | Depends On | Blocks |
|---|---|---|
| 1 | none | 2-15 |
| 2 | 1 | 3-10, 14, 15 |
| 3 | 1,2 | 5-15 |
| 4 | 1,2,3 | 5,7,11,13,15 |
| 5 | 1,2,3,4 | 6,7,11,13,15 |
| 6 | 1,2,3,5 | 11,13,15 |
| 7 | 1,2,3,4,5 | 8,10,11,13,15 |
| 8 | 1,2,3,5,7 | 9,10,11,13,15 |
| 9 | 1,2,3,5,7,8 | 12,15 |
| 10 | 1,2,3,7,8 | 11,13,15 |
| 11 | 1-10 | 12,15 |
| 12 | 1-11 | 15 |
| 13 | 1-10 | 15 |
| 14 | 1,2 | 15 |
| 15 | 1-14 | Final Verification |

### Agent Dispatch Summary (wave → task count → categories)
- Wave 1 → 1 task → `unspecified-high`
- Wave 2 → 1 task → `unspecified-high`
- Wave 3 → 1 task → `unspecified-high`
- Wave 4 → 1 task → `unspecified-high`
- Wave 5 → 1 task → `unspecified-high`
- Wave 6 → 2 tasks → `unspecified-high`
- Wave 7 → 1 task → `unspecified-high`
- Wave 8 → 2 tasks → `unspecified-high`
- Wave 9 → 3 tasks → `visual-engineering`, `unspecified-high`
- Wave 10 → 1 task → `visual-engineering`
- Wave 11 → 1 task → `deep`

## TODOs
> Implementation + Test = ONE task. Never separate.
> EVERY task MUST have: Agent Profile + Parallelization + QA Scenarios.

- [x] 1. Scaffold TypeScript monorepo, tooling, and local dev baseline

  **What to do**: Create `pnpm` workspace with `apps/api`, `apps/web`, `apps/mobile`, `packages/shared`, `packages/config`, `packages/test-utils`; configure TypeScript project references, ESLint, Prettier, Husky, lint-staged, Docker Compose for PostgreSQL/Redis, root scripts: `lint`, `typecheck`, `test`, `test:e2e:api`, `test:e2e:web`, `test:e2e:mobile`, `dev`, `build`. Create README, TESTING, CONTRIBUTING, `.env.example`, and CI workflow running install/lint/typecheck/test/build.
  **Must NOT do**: Do not add application features. Do not hardcode secrets. Do not choose npm/yarn; use pnpm only.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: multi-package greenfield setup with CI and dev infra.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - no UI design in this task.

  **Parallelization**: Can Parallel: NO | Wave 1 | Blocks: 2-15 | Blocked By: none

  **References**:
  - Research: repo explore found no manifests/configs; scaffold from scratch.
  - External: `https://docs.nestjs.com/fundamentals/testing` - NestJS Jest/Supertest baseline.
  - External: `https://docs.expo.dev/develop/unit-testing/` - Expo Jest setup.
  - External: `https://playwright.dev` - Playwright e2e baseline.

  **Acceptance Criteria**:
  - [ ] `pnpm install --frozen-lockfile` exits 0.
  - [ ] `pnpm lint` exits 0.
  - [ ] `pnpm typecheck` exits 0.
  - [ ] `pnpm test` exits 0 with at least one smoke test per workspace.
  - [ ] `docker compose up -d postgres redis` starts and `docker compose ps` shows healthy/running services.
  - [ ] `.github/workflows/ci.yml` runs install, lint, typecheck, test, and build jobs without requiring cloud credentials.

  **QA Scenarios**:
  ```
  Scenario: Local developer bootstrap
    Tool: Bash
    Steps: pnpm install --frozen-lockfile && docker compose up -d postgres redis && pnpm lint && pnpm typecheck && pnpm test
    Expected: All commands exit 0; smoke tests run in api/web/mobile/shared packages.
    Evidence: .omo/evidence/task-1-scaffold.txt

  Scenario: Missing env does not expose secrets
    Tool: Bash
    Steps: cp .env.example .env.local && pnpm build
    Expected: Build either succeeds with safe defaults or fails with explicit documented missing variable names; no secret values appear in logs.
    Evidence: .omo/evidence/task-1-env-safety.txt
  ```

  **Commit**: YES | Message: `chore(repo): scaffold monorepo and tooling` | Files: root config, `apps/*`, `packages/*`, `.github/workflows/ci.yml`, docs

- [x] 2. Design PostgreSQL schema, migrations, seeds, and shared contracts

  **What to do**: Implement DB access using Prisma. Define schema for users, schools, school_domains, email_verification_codes, refresh_tokens, products, product_images, favorites, chats, messages, transactions, reviews, reports, notifications, device_tokens, admin_audit_logs. Seed five schools and subdomains from spec. Add shared Zod/TypeScript contracts in `packages/shared` matching API DTOs. Add migration and seed tests.
  **Must NOT do**: Do not add precise GPS/address fields. Do not model payment, escrow, checkout, refund, payout, or fees. Do not add multi-role RBAC beyond `USER`/`ADMIN`.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: data architecture and shared contracts.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - no UI.

  **Parallelization**: Can Parallel: NO | Wave 2 | Blocks: 3-15 | Blocked By: 1

  **References**:
  - Spec: core DB entities Users, Schools, Products, ProductImages, Chats, Messages, Reviews.
  - Draft defaults: listing state machine, image constraints, school-coordinate distance, admin audit policy.

  **Acceptance Criteria**:
  - [ ] `pnpm --filter api db:migrate:test` exits 0 against test DB.
  - [ ] `pnpm --filter api db:seed:test` exits 0 and creates exactly the five named launch schools with domains/subdomains.
  - [ ] Schema has no `latitude`, `longitude`, `address`, `payment`, `escrow`, `refund`, `payout`, or `fee` fields except school-level coordinates.
  - [ ] Contract tests prove shared schemas reject invalid product status transitions and invalid report/review payloads.

  **QA Scenarios**:
  ```
  Scenario: Idempotent school seed
    Tool: Bash
    Steps: pnpm --filter api db:reset:test && pnpm --filter api db:seed:test && pnpm --filter api db:seed:test && pnpm --filter api test -- schema.seed.spec.ts
    Expected: No duplicate schools/domains; seeded domains include ntpu.edu.tw, ntu.edu.tw, ncku.edu.tw, ncu.edu.tw, nycu.edu.tw and documented subdomains.
    Evidence: .omo/evidence/task-2-seed.txt

  Scenario: Privacy/payment guardrail
    Tool: Bash
    Steps: pnpm --filter api test -- schema.guardrails.spec.ts
    Expected: Tests fail if precise GPS/address or payment-adjacent columns/contracts are introduced.
    Evidence: .omo/evidence/task-2-guardrails.txt
  ```

  **Commit**: YES | Message: `feat(db): add schema migrations seeds and contracts` | Files: `apps/api/prisma/*`, `packages/shared/*`, tests

- [x] 3. Implement NestJS auth, school email verification, token lifecycle, and guards

  **What to do**: Build `AuthModule`, `UsersModule`, `SchoolsModule`; implement email/password registration, password hashing with argon2id, 6-digit numeric email verification code stored hashed with 15-minute expiry, email sending adapter with dev console transport, login, refresh token rotation, refresh-token reuse detection that invalidates all sessions for that user, logout, JWT guards, verified-user guard, `ADMIN` guard, disabled-domain behavior, and OAuth placeholder interfaces with no user-facing Google/Apple route enabled.
  **Must NOT do**: Do not implement public Google/Apple login. Do not allow unverified users to create listings/chat/favorite/transact. Do not store plaintext passwords or verification codes.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: security-sensitive auth and guards.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API only.

  **Parallelization**: Can Parallel: NO | Wave 3 | Blocks: 4-15 | Blocked By: 1,2

  **References**:
  - External: `https://docs.nestjs.com/security/authentication` - Passport/JWT patterns.
  - External: `https://docs.nestjs.com/techniques/validation` - global ValidationPipe.
  - Pattern: `packages/shared` contracts from Task 2.

  **Acceptance Criteria**:
  - [ ] `pnpm --filter api test -- auth` passes unit/integration tests for register, verify, login, refresh, logout.
  - [ ] API e2e rejects invalid domain, disabled domain, duplicate email, expired verification token, replayed verification token, invalid credentials, and unverified protected action.
  - [ ] Refresh token rotation detects reuse and invalidates all refresh tokens for that user.
  - [ ] `ADMIN` guard denies normal users and permits seeded/admin-created admin.

  **QA Scenarios**:
  ```
  Scenario: Student verifies and logs in
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- auth.e2e-spec.ts --testNamePattern="register verify login"
    Expected: ntu.edu.tw user registers, receives dev verification token, verifies once, logs in, refreshes token, accesses /me.
    Evidence: .omo/evidence/task-3-auth-happy.txt

  Scenario: Unverified or disabled-domain user is blocked
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- auth.e2e-spec.ts --testNamePattern="blocked verification cases"
    Expected: unverified user cannot create product; disabled-domain registration and token replay return 4xx with stable error codes.
    Evidence: .omo/evidence/task-3-auth-failure.txt
  ```

  **Commit**: YES | Message: `feat(auth): add school email verification and guards` | Files: `apps/api/src/modules/auth/*`, `users/*`, `schools/*`, tests

- [x] 4. Implement R2-compatible upload service for product and chat images

  **What to do**: Build `UploadModule` with S3-compatible R2 client, local test adapter, MIME/extension/size validation, image count enforcement, private write via server credentials, public read URLs through configured R2 public domain/CDN, object key naming, cleanup service for orphaned uploads, and API endpoints used by products/chat. Listing images max 10; chat image message max 1; allowed JPG/PNG/WEBP; max 5MB each.
  **Must NOT do**: Do not accept base64 image uploads. Do not allow SVG/GIF/PDF. Do not expose R2 credentials client-side.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: file/security/storage integration.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API/storage only.

  **Parallelization**: Can Parallel: NO | Wave 4 | Blocks: 5,7,11,13,15 | Blocked By: 1,2,3

  **References**:
  - External: `https://docs.nestjs.com/techniques/file-upload` - Multer/FileInterceptor validation.
  - External: `https://developers.cloudflare.com/r2/` - S3-compatible endpoint behavior.
  - Expo research: use `expo-image-picker` + FormData, not base64.

  **Acceptance Criteria**:
  - [ ] API upload tests pass for JPG/PNG/WEBP under 5MB.
  - [ ] API rejects unsupported type, oversized file, 11th listing image, and 2nd image in a single chat image message.
  - [ ] Failed product/chat creation after upload marks object as orphaned or deletes it.
  - [ ] Tests run with local fake storage without cloud credentials.

  **QA Scenarios**:
  ```
  Scenario: Product image upload succeeds
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- upload.e2e-spec.ts --testNamePattern="valid product images"
    Expected: 10 WEBP/JPG/PNG images upload, DB rows created with safe object keys and retrievable URLs.
    Evidence: .omo/evidence/task-4-upload-happy.txt

  Scenario: Invalid upload rejected and cleaned
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- upload.e2e-spec.ts --testNamePattern="invalid images"
    Expected: SVG/6MB/11th image rejected with 4xx; no active product image row remains; orphan cleanup evidence recorded.
    Evidence: .omo/evidence/task-4-upload-failure.txt
  ```

  **Commit**: YES | Message: `feat(upload): add r2 image upload validation` | Files: `apps/api/src/modules/upload/*`, tests, env docs

- [x] 5. Implement products, categories, listing state machine, and PostgreSQL search

  **What to do**: Build `ProductsModule`, `CategoriesModule`, and `SearchModule`; implement product CRUD, categories from spec, statuses `active/reserved/sold/completed/delisted`, seller-only edits, admin takedown hooks, school-coordinate distance bands, keyword search with PostgreSQL full-text/trigram where available, filters (keyword/category/price/same/all school/distance), sorts (newest/cheapest/school-distance/seller-rating), and default exclusion of non-active/taken-down listings.
  **Must NOT do**: Do not add exact GPS/address. Do not introduce external search service. Do not expose delisted/sold/completed in default search.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: core marketplace domain and search semantics.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API/domain only.

  **Parallelization**: Can Parallel: NO | Wave 5 | Blocks: 6,7,11,13,15 | Blocked By: 1,2,3,4

  **References**:
  - Spec sections: 商品系統, 商品分類, 校園定位系統, 搜尋系統.
  - Draft defaults: search filters/sorts and listing state machine.

  **Acceptance Criteria**:
  - [ ] API e2e tests pass for create/edit/delete/detail/list/search products.
  - [ ] Invalid title, negative price, unsupported category, over-10 images, unverified seller, and blocked seller return stable 4xx errors.
  - [ ] Default search excludes `reserved`, `sold`, `completed`, `delisted`, and taken-down products.
  - [ ] School-distance search uses school coordinates only and returns distance bands, not coordinates.

  **QA Scenarios**:
  ```
  Scenario: Verified student lists and searches iPad
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- products-search.e2e-spec.ts --testNamePattern="search iPad happy path"
    Expected: active product appears with category 電子產品, price filter 1000-5000, same-school filter, and newest/cheapest sorting.
    Evidence: .omo/evidence/task-5-products-search-happy.txt

  Scenario: Hidden states and privacy guardrail
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- products-search.e2e-spec.ts --testNamePattern="hidden states and no gps"
    Expected: reserved/sold/delisted/taken-down products absent from default search; response contains no latitude/longitude/address fields.
    Evidence: .omo/evidence/task-5-products-search-failure.txt
  ```

  **Commit**: YES | Message: `feat(products): add listings categories and postgres search` | Files: `apps/api/src/modules/products/*`, `search/*`, tests

- [x] 6. Implement profiles, reputation summary, and favorites

  **What to do**: Build profile read/update, avatar integration through upload service, public seller profile with nickname/school/rating/trade count/join date/completion rate, favorite/unfavorite product and seller endpoints, idempotent favorite semantics, and search/listing profile joins. Rating can be computed from completed reviews and completion rate; if no reviews, show unrated state.
  **Must NOT do**: Do not expose email to public profiles. Do not let users favorite delisted/taken-down products. Do not implement AI recommendations.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: user domain and API behavior.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API/domain first.

  **Parallelization**: Can Parallel: YES | Wave 6 | Blocks: 11,13,15 | Blocked By: 1,2,3,5

  **References**:
  - Spec sections: 個人檔案, 收藏系統, 評價系統.
  - API contracts from `packages/shared`.

  **Acceptance Criteria**:
  - [ ] `GET /me`, `PATCH /me`, `GET /users/:id/public`, favorite product, unfavorite product, favorite seller, unfavorite seller tests pass.
  - [ ] Duplicate favorite requests are idempotent.
  - [ ] Public profile excludes email and auth metadata.
  - [ ] Taken-down/delisted product favorites fail or become hidden according to documented behavior.

  **QA Scenarios**:
  ```
  Scenario: User favorites product and seller
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- favorites-profile.e2e-spec.ts --testNamePattern="favorite happy path"
    Expected: favorite appears once after repeated calls; public seller profile shows nickname, school, rating summary, not email.
    Evidence: .omo/evidence/task-6-favorites-happy.txt

  Scenario: Hidden product cannot be favorited
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- favorites-profile.e2e-spec.ts --testNamePattern="hidden favorite rejection"
    Expected: delisted/taken-down product favorite returns 4xx and does not appear in favorites list.
    Evidence: .omo/evidence/task-6-favorites-failure.txt
  ```

  **Commit**: YES | Message: `feat(users): add profiles reputation and favorites` | Files: `apps/api/src/modules/users/*`, `favorites/*`, tests

- [x] 7. Implement realtime chat with text, image, quick replies, product cards, and access control

  **What to do**: Build `ChatModule` with REST chat bootstrap endpoints and Socket.IO gateway namespace `/chat`; create chats per buyer/seller/product; messages support `text`, `image`, `quick_reply`, `product_card`, `system`; enforce seller/buyer room access; persist sent/read status; support reconnect and JWT handshake auth; integrate Redis adapter when `REDIS_URL` configured; prevent blocked users from sending new messages while preserving old chat readability.
  **Must NOT do**: Do not implement typing indicators, reactions, message search, deletion, or background mobile websocket processing. Do not let arbitrary users join rooms.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: realtime, auth, persistence, edge cases.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API/gateway only.

  **Parallelization**: Can Parallel: YES | Wave 6 | Blocks: 8,10,11,13,15 | Blocked By: 1,2,3,4,5

  **References**:
  - External: `https://docs.nestjs.com/websockets/gateways` - Gateway patterns.
  - External: `https://socket.io/docs/v4/` - namespaces, auth, reconnection, Redis adapter.
  - Spec section: 聊天系統.

  **Acceptance Criteria**:
  - [ ] API/gateway e2e tests prove buyer and seller can exchange text/image/product-card messages in correct room.
  - [ ] Unauthorized user room join, invalid JWT, expired JWT, blocked sender, and non-participant product access are rejected.
  - [ ] Image message uses upload constraints and records message only after successful upload association.
  - [ ] Read receipts update `sent/read` state without exposing chats to outsiders.

  **QA Scenarios**:
  ```
  Scenario: Buyer and seller chat about product
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- chat.e2e-spec.ts --testNamePattern="buyer seller realtime happy path"
    Expected: buyer creates chat for active product, sends text/image/quick reply, seller receives product card and marks read.
    Evidence: .omo/evidence/task-7-chat-happy.txt

  Scenario: Unauthorized chat access blocked
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- chat.e2e-spec.ts --testNamePattern="unauthorized and blocked"
    Expected: third user cannot join room; blocked user cannot send; old chat remains readable to participants.
    Evidence: .omo/evidence/task-7-chat-failure.txt
  ```

  **Commit**: YES | Message: `feat(chat): add realtime messaging and access control` | Files: `apps/api/src/modules/chat/*`, tests

- [x] 8. Implement transaction completion and review foundation

  **What to do**: Build transaction APIs tied to product/chat: seller reserves product for a buyer, seller marks sold to selected buyer, buyer confirms completion, then buyer and seller can each create one review. Enforce listing transitions: `active -> reserved -> sold -> completed`, `active/reserved -> delisted`, `reserved -> active`; invalid transitions rejected. Compute seller rating from review average + completion data; expose simplified review UX contracts.
  **Must NOT do**: Do not add payment status, order totals, checkout, refund, escrow, or dispute fields. Do not let non-selected buyer complete or review.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: critical trust/state-machine logic.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API/domain only.

  **Parallelization**: Can Parallel: NO | Wave 7 | Blocks: 9,10,11,13,15 | Blocked By: 1,2,3,5,7

  **References**:
  - Spec sections: 交易系統, 評價系統.
  - Metis guardrail: freeze state machine before UI.

  **Acceptance Criteria**:
  - [ ] E2E tests pass for reserve, unreserve, sold, buyer confirm completion, buyer review, seller review.
  - [ ] Invalid transitions return 409 with stable error codes.
  - [ ] Duplicate review, self-review, review without completed transaction, and non-selected buyer review are rejected.
  - [ ] Completed products remain visible in chat/history but absent from default search.

  **QA Scenarios**:
  ```
  Scenario: Seller selects buyer and both review
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- transactions-reviews.e2e-spec.ts --testNamePattern="complete transaction and reviews"
    Expected: selected buyer confirms completion; buyer and seller each create exactly one visible review; rating summary updates.
    Evidence: .omo/evidence/task-8-transaction-review-happy.txt

  Scenario: Invalid transaction/review blocked
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- transactions-reviews.e2e-spec.ts --testNamePattern="invalid transitions and reviews"
    Expected: non-selected buyer cannot complete/review; sold product cannot return active; duplicate review rejected.
    Evidence: .omo/evidence/task-8-transaction-review-failure.txt
  ```

  **Commit**: YES | Message: `feat(transactions): add completion and review foundation` | Files: `apps/api/src/modules/transactions/*`, `reviews/*`, tests

- [x] 9. Implement reports, minimum admin operations, and audit logs

  **What to do**: Build `ReportsModule` and `AdminModule`; support reports against users, products, and messages with types scam/fake_product/inappropriate/spam; implement admin UI/API contracts for report queue, resolve report, warn/block/unblock user, takedown/restore product, disable/enable school domain, and audit log query. Single `ADMIN` role only. Record audit logs for every moderation/domain action with actor, target, action, reason, timestamp.
  **Must NOT do**: Do not implement auto-hide after N reports. Add a documented disabled config value `REPORT_AUTO_HIDE_ENABLED=false` only. Do not add full analytics dashboards or multi-role RBAC.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: trust/safety and authorization-sensitive operations.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - API/admin contracts first.

  **Parallelization**: Can Parallel: YES | Wave 8 | Blocks: 12,15 | Blocked By: 1,2,3,5,7,8

  **References**:
  - Spec sections: 檢舉系統, 管理後台.
  - Draft default: minimum operable admin plus audit logs.

  **Acceptance Criteria**:
  - [ ] User/product/message report e2e tests pass.
  - [ ] Admin-only block/unblock, takedown/restore, report resolve, and domain disable/enable tests pass.
  - [ ] Each admin action creates an immutable audit log row.
  - [ ] Blocked users cannot create products, send messages, favorite, or transact; old chats/history remain readable.

  **QA Scenarios**:
  ```
  Scenario: Admin resolves product scam report
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- admin-reports.e2e-spec.ts --testNamePattern="resolve product report"
    Expected: user reports product as 詐騙; admin reviews report, takes product down, audit log records action and reason.
    Evidence: .omo/evidence/task-9-admin-report-happy.txt

  Scenario: Non-admin moderation denied
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- admin-reports.e2e-spec.ts --testNamePattern="non admin denied and blocked behavior"
    Expected: normal user gets 403 for admin endpoints; blocked user cannot create listing or send chat message.
    Evidence: .omo/evidence/task-9-admin-report-failure.txt
  ```

  **Commit**: YES | Message: `feat(admin): add reports moderation and audit logs` | Files: `apps/api/src/modules/reports/*`, `admin/*`, tests

- [x] 10. Implement notification foundation and device-token readiness

  **What to do**: Build `NotificationsModule`; persist in-app notifications for new message, product sold/completed, favorite product price drop, review prompt, report resolution; implement read/unread APIs; implement device-token registration endpoints for Expo push readiness; create notification event producers from chat/transaction/review/report/product price update. Add dev-only fake push sender and document production push excluded from acceptance.
  **Must NOT do**: Do not require App Store/Play Store production push delivery. Do not add notification preferences UI; use API defaults only.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: cross-module event integration.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - backend foundation first.

  **Parallelization**: Can Parallel: YES | Wave 8 | Blocks: 11,13,15 | Blocked By: 1,2,3,7,8

  **References**:
  - Spec section: 通知系統.
  - External: `https://docs.expo.dev/push-notifications/push-notifications-setup/` - Expo token model.

  **Acceptance Criteria**:
  - [ ] Notification creation tests pass for chat message, sold/completed transaction, favorite price drop, review prompt, report resolution.
  - [ ] Read/unread/list endpoints work and are user-scoped.
  - [ ] Device token registration validates platform/token/user ownership and deduplicates tokens.
  - [ ] Test suite uses fake sender and never requires real FCM/APNs credentials.

  **QA Scenarios**:
  ```
  Scenario: In-app notification emitted from chat
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- notifications.e2e-spec.ts --testNamePattern="chat notification"
    Expected: seller receives unread notification after buyer sends message; marking read removes unread count.
    Evidence: .omo/evidence/task-10-notification-happy.txt

  Scenario: Device token validation and fake push safety
    Tool: Bash
    Steps: pnpm --filter api test:e2e -- notifications.e2e-spec.ts --testNamePattern="device token invalid and fake sender"
    Expected: invalid token/platform rejected; fake sender records event without external credentials.
    Evidence: .omo/evidence/task-10-notification-failure.txt
  ```

  **Commit**: YES | Message: `feat(notifications): add in-app notifications and push readiness` | Files: `apps/api/src/modules/notifications/*`, tests

- [ ] 11. Build Next.js Web MVP user experience

  **What to do**: Build Web app with App Router route groups for public/authenticated/admin shells; zh-TW copy; Auth.js Credentials provider using NestJS API and JWT session strategy; registration/email verification/login/logout; product browse/search/detail/create/edit; image uploads; favorites; seller profile; chat UI with Socket.IO; transaction/review flows; notification list; responsive Tailwind UI; Playwright e2e flows. Use `next/image` remotePatterns for R2 URLs and React Hook Form + Zod.
  **Must NOT do**: Do not call API with exposed secrets. Do not add payment UI. Do not show exact GPS/address. Do not show Google/Apple OAuth buttons.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: full Web UX, forms, responsive UI, QA with Playwright.
  - Skills: [] - no specialized skill required.
  - Omitted: [`artistry`] - conventional product UI preferred.

  **Parallelization**: Can Parallel: YES | Wave 9 | Blocks: 12,15 | Blocked By: 1-10

  **References**:
  - External: Next.js App Router docs for layouts/loading/error and env variables.
  - External: Auth.js Credentials/JWT docs.
  - External: React Hook Form + Zod docs.
  - API contracts: `packages/shared` generated in Task 2 and APIs from Tasks 3-10.

  **Acceptance Criteria**:
  - [ ] `pnpm --filter web lint && pnpm --filter web typecheck && pnpm --filter web test` exits 0.
  - [ ] `pnpm test:e2e:web` passes registration→verify→create listing→search→favorite→chat→reserve/sold→buyer complete→review flow.
  - [ ] Playwright verifies product image upload validation and no precise GPS/address/payment UI text appears.
  - [ ] Web is responsive at 390px, 768px, and 1280px screenshots.

  **QA Scenarios**:
  ```
  Scenario: Web full marketplace happy path
    Tool: Playwright
    Steps: Run pnpm test:e2e:web --grep "web marketplace happy path" with seeded ntu buyer and ntpu seller; create iPad listing, search, favorite, chat, reserve, complete, review.
    Expected: Flow completes with visible zh-TW states and evidence screenshots for listing/search/chat/review.
    Evidence: .omo/evidence/task-11-web-happy.zip

  Scenario: Web guardrails visible
    Tool: Playwright
    Steps: Run pnpm test:e2e:web --grep "web guardrails"; attempt unverified listing, invalid image upload, direct admin URL as normal user, search hidden product.
    Expected: Stable zh-TW error messages; no payment UI; no GPS/address fields; normal user admin route denied.
    Evidence: .omo/evidence/task-11-web-failure.zip
  ```

  **Commit**: YES | Message: `feat(web): build marketplace mvp experience` | Files: `apps/web/*`, web tests

- [ ] 12. Build minimum operable Web admin console

  **What to do**: Add admin route group in Web for report queue/detail, user block/unblock, product takedown/restore, school/domain list/add/disable, audit log viewer. Reuse API from Task 9, require `ADMIN`, zh-TW labels, no analytics dashboards beyond simple counts needed for queues.
  **Must NOT do**: Do not implement DAU/MAU charts, exports, multi-role RBAC, or auto-moderation.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: admin UI and Playwright verification.
  - Skills: [] - no specialized skill required.
  - Omitted: [`artistry`] - operational UI, not creative UX.

  **Parallelization**: Can Parallel: NO | Wave 10 | Blocks: 15 | Blocked By: 1-11

  **References**:
  - API: Task 9 admin/report endpoints.
  - Guardrail: single `ADMIN` role and audit logs required.

  **Acceptance Criteria**:
  - [ ] `pnpm test:e2e:web --grep "admin"` passes.
  - [ ] Admin can resolve report, takedown product, block user, disable domain, and view corresponding audit logs.
  - [ ] Normal user receives 403/redirect from every admin route.
  - [ ] No analytics dashboard routes/charts exist except queue counts.

  **QA Scenarios**:
  ```
  Scenario: Admin moderation workflow
    Tool: Playwright
    Steps: Login as seeded admin, open /admin/reports, resolve scam report with product takedown, inspect audit log.
    Expected: Product hidden from search; report resolved; audit row shows actor/action/reason/time.
    Evidence: .omo/evidence/task-12-admin-happy.zip

  Scenario: Admin route denied for normal user
    Tool: Playwright
    Steps: Login as normal verified user and navigate to /admin/reports, /admin/schools, /admin/audit.
    Expected: Each route redirects or shows 403; no admin data rendered in DOM/network response.
    Evidence: .omo/evidence/task-12-admin-failure.zip
  ```

  **Commit**: YES | Message: `feat(web-admin): add moderation console` | Files: `apps/web/app/admin/*`, tests

- [ ] 13. Build Expo React Native Mobile MVP user experience

  **What to do**: Build Expo app with Expo Router protected route groups; zh-TW UI; SecureStore refresh token + memory access token; registration/email verification/login/logout; product browse/search/detail/create/edit; image picker uploads; favorites; seller profile; chat with Socket.IO reconnect and AppState handling; transaction/review flows; notification list and device-token registration readiness; Jest/RNTL/router tests and Maestro critical flows.
  **Must NOT do**: Do not store access token persistently. Do not rely on Expo Go for push acceptance. Do not implement background websocket messaging. Do not show precise GPS/address or payments.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: full mobile UX, navigation, permissions, simulator QA.
  - Skills: [] - no specialized skill required.
  - Omitted: [`artistry`] - conventional marketplace UI.

  **Parallelization**: Can Parallel: YES | Wave 9 | Blocks: 15 | Blocked By: 1-10

  **References**:
  - External: `https://docs.expo.dev/router/introduction/` - Expo Router.
  - External: `https://docs.expo.dev/versions/latest/sdk/securestore/` - token storage.
  - External: `https://docs.expo.dev/versions/latest/sdk/imagepicker/` - image picker.
  - External: `https://docs.expo.dev/develop/unit-testing/` - jest-expo.
  - API contracts: `packages/shared` and APIs from Tasks 3-10.

  **Acceptance Criteria**:
  - [ ] `pnpm --filter mobile lint && pnpm --filter mobile typecheck && pnpm --filter mobile test` exits 0.
  - [ ] Maestro/simulator flow passes registration→verify→create listing→search→favorite→chat→reserve/sold→buyer complete→review.
  - [ ] SecureStore tests/mocks prove refresh token persists and access token is memory-only.
  - [ ] Image picker permission denied, invalid image type, expired token reconnect, and blocked user cases have visible zh-TW handling.

  **QA Scenarios**:
  ```
  Scenario: Mobile full marketplace happy path
    Tool: interactive_bash + Maestro
    Steps: Start API/test backend, launch Expo dev build/simulator, run pnpm mobile:maestro:test --flow marketplace-happy.
    Expected: User registers/verifies, creates product with images, buyer searches/favorites/chats, seller sells to buyer, buyer completes and reviews.
    Evidence: .omo/evidence/task-13-mobile-happy.mp4

  Scenario: Mobile auth/upload/reconnect failures
    Tool: interactive_bash + Maestro
    Steps: Run pnpm mobile:maestro:test --flow mobile-guardrails; deny image permission, upload invalid image, expire JWT before socket reconnect, block user.
    Expected: App shows zh-TW errors; refresh flow recovers where allowed; blocked user cannot send; no crash.
    Evidence: .omo/evidence/task-13-mobile-failure.mp4
  ```

  **Commit**: YES | Message: `feat(mobile): build expo marketplace mvp` | Files: `apps/mobile/*`, mobile tests

- [x] 14. Configure deployment, environments, health checks, and release pipelines

  **What to do**: Add production-ready config for Web on Vercel, API Dockerfile and Railway-class deployment docs/config, PostgreSQL/Redis env/migrations, R2 env, EAS build profiles, staging/production env docs, API health checks with DB/Redis, migration command, seed command, smoke tests, preview deploy checks, and secret handling docs. CI must run without cloud credentials; deployment jobs require documented secrets.
  **Must NOT do**: Do not commit real secrets. Do not require production push credentials for normal CI. Do not deploy to production or staging in this task; only create configs, docs, and local smoke checks.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: deployment and release engineering.
  - Skills: [] - no specialized skill required.
  - Omitted: [`visual-engineering`] - infra only.

  **Parallelization**: Can Parallel: YES | Wave 9 | Blocks: 15 | Blocked By: 1,2

  **References**:
  - External: `https://vercel.com/docs/environment-variables` - env scopes.
  - External: `https://docs.nestjs.com/deployment` - Docker deployment.
  - External: `https://docs.expo.dev/build/introduction/` - EAS profiles.
  - External: `https://docs.expo.dev/eas/workflows/introduction/` - EAS workflows.

  **Acceptance Criteria**:
  - [ ] `pnpm build` succeeds for all packages/apps.
  - [ ] `docker build` succeeds for API.
  - [ ] `pnpm smoke:local` starts local stack, migrates, seeds, and checks `/health`.
  - [ ] `.env.example` documents Web/API/Mobile/R2/DB/Redis/EAS variables without real values.
  - [ ] CI separates credential-free checks from deployment jobs guarded by secrets.

  **QA Scenarios**:
  ```
  Scenario: Local production-like smoke test
    Tool: Bash
    Steps: docker compose up -d && pnpm --filter api db:migrate && pnpm --filter api db:seed && pnpm smoke:local
    Expected: API health reports DB/Redis healthy; Web can call API; seeded admin and schools exist.
    Evidence: .omo/evidence/task-14-deploy-smoke.txt

  Scenario: Secret-free CI safety
    Tool: Bash
    Steps: env -i PATH="$PATH" HOME="$HOME" pnpm lint && pnpm typecheck && pnpm test
    Expected: Credential-free checks pass or fail only for documented non-secret local service requirements; no cloud credential required.
    Evidence: .omo/evidence/task-14-ci-safety.txt
  ```

  **Commit**: YES | Message: `chore(deploy): add environments health checks and release config` | Files: deployment configs, Dockerfile, EAS config, env docs, CI updates

- [ ] 15. Stabilize full-stack integration and release candidate evidence

  **What to do**: Run cross-platform integration hardening after Tasks 1-14. Fix contract mismatches, API/Web/Mobile errors, race conditions, search inconsistencies, Socket.IO reconnect issues, upload cleanup gaps, admin moderation regressions, and env/deployment smoke failures. Produce release-candidate evidence bundle summarizing all commands and QA artifacts.
  **Must NOT do**: Do not add new scope. Do not introduce payments, precise GPS, analytics dashboards, OAuth login, AI, or external search. Do not mark final verification complete before user approval.

  **Recommended Agent Profile**:
  - Category: `deep` - Reason: cross-system stabilization and integration debugging.
  - Skills: [] - no specialized skill required.
  - Omitted: [`quick`] - not a small fix.

  **Parallelization**: Can Parallel: NO | Wave 11 | Blocks: Final Verification | Blocked By: 1-14

  **References**:
  - Evidence from Tasks 1-14.
  - This plan's Must Have / Must NOT Have sections.
  - Shared contracts in `packages/shared`.

  **Acceptance Criteria**:
  - [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm build` exits 0.
  - [ ] `pnpm test:e2e:api && pnpm test:e2e:web` exits 0.
  - [ ] Mobile Maestro/simulator critical flows pass or documented simulator evidence exists.
  - [ ] `.omo/evidence/release-candidate-summary.md` links evidence for Tasks 1-14 and lists no unresolved critical defects.
  - [ ] Automated grep/contract guardrails show no payment/GPS/external-search scope violations.

  **QA Scenarios**:
  ```
  Scenario: Release candidate full-stack happy path
    Tool: Bash + Playwright + Maestro
    Steps: pnpm verify:rc runs lint/typecheck/unit/api-e2e/web-e2e/mobile-e2e/local-smoke.
    Expected: All checks pass; release-candidate summary generated with links to evidence artifacts.
    Evidence: .omo/evidence/task-15-rc-happy.md

  Scenario: Scope fidelity regression scan
    Tool: Bash
    Steps: Run scripted scans for forbidden payment/GPS/OAuth/external-search terms in schema/API/UI plus targeted tests for hidden product/search/admin guardrails.
    Expected: No forbidden fields/routes/UI states except explicit exclusions/comments; targeted guardrail tests pass.
    Evidence: .omo/evidence/task-15-scope-failure-scan.txt
  ```

  **Commit**: YES | Message: `chore(release): stabilize mvp release candidate` | Files: fixes across apps/packages, evidence summary, verification scripts

## Final Verification Wave (MANDATORY — after ALL implementation tasks)
> 4 review agents run in PARALLEL. ALL must APPROVE. Present consolidated results to user and get explicit "okay" before completing.
> **Do NOT auto-proceed after verification. Wait for user's explicit approval before marking work complete.**
> **Never mark F1-F4 as checked before getting user's okay.** Rejection or user feedback -> fix -> re-run -> present again -> wait for okay.
- [ ] F1. Plan Compliance Audit — oracle
- [ ] F2. Code Quality Review — unspecified-high
- [ ] F3. Real Manual QA — unspecified-high (+ playwright)
- [ ] F4. Scope Fidelity Check — deep

## Commit Strategy
- Commit after each task when acceptance criteria pass.
- Use Conventional Commits: `chore(repo): scaffold monorepo`, `feat(auth): add school email verification`, etc.
- Never commit `.env*`, secrets, local database volumes, or raw evidence screenshots containing credentials.

## Success Criteria
- All TODO acceptance criteria pass.
- Final F1-F4 all approve.
- User explicitly says okay after final verification summary.
