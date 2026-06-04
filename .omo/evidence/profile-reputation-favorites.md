# Profile, reputation, and favorites evidence

- Implemented owner profile routes: `GET /auth/me`, `PATCH /auth/me`.
- Implemented public profile route: `GET /users/:id` with no email/password/auth metadata.
- Implemented favorites routes: product/seller favorite and unfavorite plus `GET /favorites`.
- Added e2e coverage in `apps/api/test/profiles-favorites.e2e-spec.ts`.
- Verification run: `corepack pnpm --filter @swapu/api typecheck && corepack pnpm --filter @swapu/api test && corepack pnpm --filter @swapu/api test:e2e` passed with 2 unit suites and 4 e2e suites.
