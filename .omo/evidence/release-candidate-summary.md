# SwapU Release Candidate Summary

## Scope

Task 15 stabilization only. No new product scope was added during this pass.

## Repo State

- Branch: `master`.
- Working tree is dirty with expected uncommitted Web/Mobile MVP implementation, Web admin console, plan/state updates, lockfile updates, and generated `*.tsbuildinfo` files.
- Existing evidence directory before this summary contained only `profile-reputation-favorites.md`; Tasks 1-14 have mostly command-output evidence in session/tool logs rather than files under `.omo/evidence/`.

## Commands Run

| Command | Purpose | Result | Notes |
|---|---|---|---|
| `git status --short -- ':!node_modules'` | Inventory dirty state | Pass | Broad Web/Mobile/admin implementation remains uncommitted. |
| `git diff --stat -- ':!node_modules' ':!*.tsbuildinfo'` | Non-generated diff summary | Pass | Shows tracked-file summary; many new source files are untracked and not in diff stat. |
| `corepack pnpm --filter web build` | Warm `.next/types` before root chain | Pass | Mitigates known stale `.next/types` race. |
| `corepack pnpm lint && corepack pnpm typecheck && corepack pnpm test && corepack pnpm build` | Root validation | Pass | All workspace lint/typecheck/test/build gates passed. |
| `corepack pnpm test:e2e:api` | API e2e | Pass | 8 suites, 25 tests passed. |
| `corepack pnpm test:e2e:web` | Web Playwright e2e | Pass | 8 tests passed after F1 remediation, including mocked marketplace happy path. Web server logged API `ECONNREFUSED` for mocked-cookie protected pages without a live API, but tests passed. |
| `corepack pnpm test:e2e:api && corepack pnpm test:e2e:web` | Combined API/Web e2e acceptance | Pass | API 8 suites/25 tests passed; Web 7 Playwright tests passed. |
| `corepack pnpm test:e2e:mobile` | Mobile e2e acceptance check | Pass as placeholder | Prints placeholder only; no real Maestro flow exists yet. |
| `corepack pnpm --filter mobile test` | Mobile unit/component/API tests | Pass | 15 suites, 41 tests passed. |
| `corepack pnpm --filter mobile typecheck` | Mobile typecheck | Pass | `tsc -b` passed. |
| `corepack pnpm --filter mobile build` | Mobile build | Pass | `tsc -b` passed. |
| `maestro --version` | Real mobile e2e tooling check | Blocked | `command not found: maestro`. |
| `xcrun simctl list devices` | Simulator availability check | Pass | iOS 26 simulators available; iPhone 17 is booted. |
| `docker info` | Docker daemon availability check | Blocked | Cannot connect to Docker daemon at `/Users/xujunkai/.docker/run/docker.sock`. |
| `which typescript-language-server` | LSP availability check | Blocked | `typescript-language-server not found`; project CLI validation was used instead. |

## Root Validation

`corepack pnpm lint && corepack pnpm typecheck && corepack pnpm test && corepack pnpm build` exited 0 after a Web build warmup. The warmup is needed because Web typecheck can reference stale `.next/types` before Next regenerates them.

## E2E Gates

- API e2e passed: 8 suites / 25 tests.
- Web e2e passed: 8 Playwright tests after F1 remediation, including admin happy path, normal-user denial, and mocked marketplace happy-path coverage for auth, search, product detail, favorite, chat start, listing creation, and transaction/review actions.
- Combined `corepack pnpm test:e2e:api && corepack pnpm test:e2e:web` passed.

## Mobile Evidence

- Mobile unit/API/component coverage passed: 15 suites / 41 tests.
- Mobile typecheck and build passed.
- `test:e2e:mobile` is currently a placeholder script only: `Mobile e2e placeholder: Maestro scenarios will be added with user flows.`
- Maestro is not installed, so real mobile flow automation was not available in this environment. An iOS simulator is available and one iPhone 17 simulator is booted.

## Environment Blockers

- Docker daemon unavailable, so Docker/local-smoke validation could not be completed in this environment.
- `typescript-language-server` unavailable, so LSP diagnostics remain blocked; CLI lint/typecheck/test/build gates passed instead.
- Mobile Maestro flow unavailable because the `maestro` CLI is not installed.
- Web e2e protected-page tests intentionally run with fake cookies and no live API, producing expected dev-server `ECONNREFUSED` logs while still passing UI guardrail assertions.

## Fixes Applied During Stabilization

- Fixed Web admin route test type issue (`string | undefined` route id) after `web typecheck` failure.
- Fixed Web admin e2e helper typing and route mock ordering after `web typecheck`/admin e2e failures.
- Reran targeted and parent gates after fixes: admin tests, Web typecheck/lint, Web e2e, full Web tests/build, root chain.

## Forbidden-Scope Scan

Scan command:

```bash
rg -n -i "payment|refund|escrow|payout|stripe|gps|geolocation|latitude|longitude|address|oauth|google|apple|analytics|dau|mau|dashboard|meilisearch|elasticsearch|openai|\bai\b" . --glob '!node_modules/**' --glob '!*.tsbuildinfo'
```

Findings were classified as allowed exceptions:

- Guardrail tests and e2e regexes asserting forbidden copy is absent.
- Shared/API schema tests that intentionally reject payment/GPS/address fields.
- School coordinate schema tests; school-level coordinates are allowed by the plan.
- Backend-only OAuth strategy placeholders from Task 3; no public Google/Apple login UI was added.
- Lockfile package names and hashes, including `stacktrace-gps`, from transitive dependencies.
- `.env.example` mention of cloud dashboards as deployment secret stores, not analytics dashboards.

No unresolved forbidden payment, precise GPS/address, analytics dashboard, external search, AI, or OAuth UI violations were found.

## Task 1-14 Evidence Links

- `.omo/evidence/profile-reputation-favorites.md` exists.
- Task 1-14 command evidence is primarily in session/tool outputs rather than dedicated files under `.omo/evidence/`.
- Task 12 Web admin and Task 13 Mobile completion are recorded in `.omo/plans/swapu-mvp-implementation.md`, `.omo/boulder.json`, and `.omo/notepads/swapu-mvp-implementation/learnings.md`.

## Release Candidate Decision

Release-candidate checks are green for root validation and API/Web e2e. Remaining limitations are environment/tooling blockers, not unresolved critical code defects:

- Docker daemon unavailable.
- Mobile real e2e unavailable because Maestro is not installed; placeholder e2e and mobile unit/type/build gates pass.
- TypeScript LSP unavailable; CLI validation passed.

## Final Verification Status

Task 15 is complete in the implementation plan. Final verification wave F1-F4 is in progress and remains governed by the plan rule: reviewer approvals must be consolidated for the user, and F1-F4 checkboxes should only be checked after the required approval step.
