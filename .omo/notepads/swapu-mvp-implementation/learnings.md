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
