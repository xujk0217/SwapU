## Task 1 scaffold findings

- Greenfield repository now has a pnpm TypeScript monorepo with `apps/api`, `apps/web`, `apps/mobile`, `packages/shared`, `packages/config`, and `packages/test-utils`.
- Root scripts use `corepack pnpm` internally because this execution environment had Corepack available but no global `pnpm` symlink.
- Web and Mobile are aligned on React 18.3.1 to avoid React type conflicts across Next.js and Expo workspaces.
- Docker Compose is configured for PostgreSQL 16 and Redis 7 with local port exposure documented in README; daemon was unavailable during verification, so service startup could not be completed in this environment.
- OpenCode LSP servers for TypeScript/ESLint/Biome were not installed; verification relied on `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` gates.

## Task 2 database/schema findings

- Prisma was added under `apps/api` and pinned to 6.19.0 because the current Node runtime does not satisfy Prisma 7's Node 20.19+ requirement.
- Initial schema and SQL migration use UUID primary keys, Prisma relations, cascade deletes for dependent auth/chat/listing rows, and explicit SQL check constraints for review score range and exactly-one favorite target.
- The only persisted coordinates are `School.coordinate_lat` and `School.coordinate_lng`; public Zod DTOs are strict and reject extra GPS/address/payment-style fields.
- Seed data is idempotent via `upsert` and covers five launch schools/domains: NTPU, NTU, NCKU, NCU, and NYCU with required subdomains.

## Task 3 authentication findings

- Auth is implemented without live PostgreSQL test dependency by overriding `PrismaService` in e2e tests with an in-memory mock.
- School-domain matching accepts exact and subdomain email domains while rejecting unsupported or inactive domains during both registration and verification.
- Verification codes and refresh tokens are never stored in plaintext: codes use argon2id and refresh tokens use SHA-256 hashes; refresh reuse revokes all user refresh sessions.
- OAuth is intentionally limited to injectable Google/Apple strategy placeholders and exposes no public login routes.

## Task 4 upload service findings

- Uploads now use multipart `POST /upload/image` only, with Multer memory storage plus Nest `ParseFilePipeBuilder` size and file type validation before extension and MIME checks in `UploadService`.
- Local dev/test storage defaults to `/tmp/swapu-uploads` and returns `http://localhost:3001/uploads/{key}` URLs; production can opt into an R2 S3-compatible adapter via server-only `R2_*` env vars.
- Prisma has an `Upload` table for orphan tracking; product/chat creation marks successful upload keys used and deletes unused local objects on failed create/limit validation.
- `ProductImage` count enforcement rejects the 11th listing image, and image chat messages reject anything other than exactly one uploaded image.

## Task 5 products/search findings

- Products now expose verified seller CRUD, image linking, status transitions, and admin takedown while public reads/search default to active listings only.
- Product responses intentionally sanitize school data down to `id`/`name`; school coordinates are used only server-side for distance-band filtering and sorting.
- Keyword search uses Prisma PostgreSQL-insensitive `contains` filters (ILIKE-style) over title/description, with category/price/school/distance filters and paginated newest/cheapest/distance/seller-rating-compatible sorting.
- Categories are served from the Prisma enum set: textbooks, electronics, furniture, clothing, sports, tickets, dorm, other.

## Task 6 realtime chat findings

- Chat now lives under `apps/api/src/modules/chat` with REST bootstrap routes and a `/chat` Socket.IO gateway; legacy `modules/chats` is no longer imported by `AppModule`.
- Chat auth intentionally uses a chat-specific JWT guard/gateway handshake that allows blocked users to authenticate for read-only access; send/start operations reject `isBlocked` users.
- Room membership is checked through the persisted `Chat` buyer/seller tuple before REST reads, socket `join_room`, sends, and read receipts, preventing arbitrary room joins.
- Message persistence uses the existing Prisma `Message` fields (`chatId`, `senderId`, `type`, `content`, `imageUrl`, `productSnapshot`, `status`); quick replies are limited to `還在嗎？`, `方便面交嗎？`, `可議價嗎？`, and product cards snapshot id/title/price/first image.
- API boot installs a Socket.IO Redis adapter only when `REDIS_URL` is configured, keeping local/test startup independent of Redis.

## Task 6 profile/reputation/favorites findings

- `GET /auth/me` and `PATCH /auth/me` now route through `UsersService`, returning private profile fields only to the owner and requiring upload-backed avatar URLs.
- `GET /users/:id` returns a sanitized public profile with school, join date, and reputation only; email/password/auth metadata are intentionally omitted.
- Reputation is computed from received review average plus seller transactions: completed trade count and completion rate over completed + cancelled transactions.
- Favorites are verified-user endpoints with idempotent create/delete semantics, product/seller list responses, and active-only product favorite enforcement so delisted/taken-down listings fail.

## Task 8 transaction/review findings

- Transaction completion now uses verified endpoints with stable 409 error `code`s for state-machine violations: product `active -> reserved -> sold -> completed`, `active/reserved -> delisted` through products, and reservation cancellation as transaction `cancelled` plus product back to `active`.
- Reservation creates the persisted `Transaction` in `reserved`; seller sell updates the selected reserved transaction to `sold` and product to `sold`; buyer completion updates transaction to `completed` and product to `completed`.
- Reviews are tied to completed transactions only, derive the reviewee from the other party, block non-parties/self-review/duplicates, and rely on the existing `@@unique([transactionId, reviewerId])` shape.
- Public user reviews return received reviews plus the existing reputation computation: average received score, review count, seller completed trade count, and completion rate over completed + cancelled seller transactions.

## Task 9 notification foundation findings

- In-app notifications now live under `apps/api/src/modules/notifications` with user-scoped pagination, unread counts, owner-only read marking, and Expo-ready device-token registration constrained to `ios`/`android`.
- Notification producers are synchronous best-effort service calls from chat messages, product sell/transaction completion, review creation, admin report resolution, and product favorite price drops.
- Push delivery remains dev-only: `FakePushService` uses `console.log` for registered device tokens and requires no FCM/APNs credentials.
- Prisma `NotificationType` gained `transaction_complete` and `price_drop` values to cover the MVP notification type set while keeping legacy values for compatibility.

## Task 9 reports/admin findings

- Reports now cover user/product/message targets with Prisma enum reasons only (`scam`, `fake_product`, `inappropriate`, `spam`) and validate target existence before persistence.
- Admin moderation lives under `/admin` using the existing `@Admin()` decorator and writes immutable `AdminAuditLog` rows for report resolution, user block toggles, product takedown/restore, and school-domain enable/disable.
- Report auto-hide is intentionally disabled via `REPORT_AUTO_HIDE_ENABLED=false`; product moderation remains manual and does not hide after any report threshold.
- Existing JWT guard blocked-user checks continue to stop product/favorite/transaction writes, while chat-specific auth keeps prior chat/message history readable and rejects new sends for blocked users.

## Task 14 deployment/release findings

- API production packaging uses a root `Dockerfile` with Node 20 multi-stage build, `pnpm deploy --prod`, and a runtime image containing only production `node_modules`, API `package.json`, and compiled `dist` output.
- Deployment config is split by target: `apps/web/vercel.json` for Next.js/Vercel, `apps/mobile/eas.json` for development/preview internal builds and production builds, and root CI jobs for credential-free checks plus Docker image validation.
- Root database commands now delegate to API Prisma commands: `pnpm db:migrate` runs `prisma migrate deploy`, and `pnpm db:seed` runs the existing idempotent seed script with local-safe defaults.
- `GET /health` intentionally returns HTTP 200 with `{ status: "ok", db, redis }` booleans so deploy platforms can distinguish process liveness from PostgreSQL/Redis dependency readiness.
- `.env.example` remains secret-free and documents local/staging/production separation; cloud credentials stay in Vercel/Railway-class API/EAS/R2 secret stores, never in CI-required checks.

## Web auth infrastructure findings

- Web auth route handlers proxy NestJS auth endpoints server-side through `API_URL`, store tokens only in HttpOnly sameSite=lax cookies, and middleware gates `/app/:path*` by the access-token cookie without adding UI pages.
- Web auth UI is intentionally split from products/chat: same-origin `/api/auth/*` forms now cover sign-in, sign-up, email verification, and `/app` protected placeholder without exposing `API_URL` to the browser.
- Web product browsing now uses same-origin `/api/categories` and `/api/products` BFF routes; create listing posts text-only product data with empty `imageKeys` until the next media-upload UI slice.
- Web profile/favorites slice proxies `/auth/me` and `/favorites/*` through same-origin BFF routes so browser code never handles the API URL or bearer token directly.
- Web chat slice starts with REST-backed text chat pages and same-origin `/api/chats*` proxies; realtime Socket.IO and image chat can be layered later without changing page routes.
- Web status slice exposes transaction/review/notification BFF routes and minimal protected action pages; transaction copy explicitly avoids payment/refund/deposit flows.
- Web product create form now uploads selected listing images through same-origin `/api/upload/image?purpose=products` before creating products with backend `imageKeys`.
- Web seller profile slice adds public `/app/users/:id` with reputation/reviews and product-detail chat entry through existing same-origin chat proxy.
- Mobile auth slice uses Expo Router `(auth)` and `(app)` groups with refresh tokens stored only through SecureStore helpers and access tokens kept in module memory for bearer API calls.
- Mobile product read path starts with public `GET /products` and `GET /products/:id` wrappers plus protected feed/detail routes; creation, favorites, and chat stay in later slices.
- Mobile favorites and seller profiles use authenticated `/favorites*` routes plus public `/users/:id` and `/users/:id/reviews`; product detail only exposes save and seller-profile entry points, not payment or location flows.
- Mobile chat and notifications use authenticated REST routes (`/chats`, `/chats/:id/messages`, `/notifications`) and intentionally avoid background websocket messaging in Task 13.
- Mobile transactions/reviews mirror the web action-center MVP: authenticated POST actions for reserve/unreserve/sell/complete/review, with no payment/refund handling.
- Web admin console uses same-origin `/api/admin/*` BFF proxies with HttpOnly access-cookie bearer forwarding, a guarded `/admin` shell, report moderation actions, ID-based domain enable/disable, and audit-log viewing; no analytics/export/multi-role scope was added.

## F1 remediation findings

- Web Playwright coverage now includes a deterministic mocked marketplace happy path spanning registration, email verification, login, product search/detail, favorite, chat start, listing creation, transaction completion, and review actions through same-origin BFF routes.
- Release-candidate evidence now records Task 15 as complete while keeping final F1-F4 verification pending until reviewer/user approval, and continues to classify Docker, Maestro, and TypeScript LSP as environment/tooling blockers.

## Final wave completion

- F1-F4 final verification checkboxes were marked complete after all reviewers reached APPROVE and the continuation directive instructed proceeding without waiting for more permission.
- Final plan scan shows no remaining `- [ ]` or `- [~]` top-level checkboxes in `.omo/plans/swapu-mvp-implementation.md`.
