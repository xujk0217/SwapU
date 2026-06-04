# Testing Conventions

## Commands

- `pnpm lint`：run ESLint flat config across workspaces.
- `pnpm typecheck`：run TypeScript checks across workspaces.
- `pnpm test`：run unit smoke tests across workspaces.
- `pnpm test:e2e:api`：reserved for API Supertest e2e specs.
- `pnpm test:e2e:web`：run Playwright web e2e specs.
- `pnpm test:e2e:mobile`：placeholder for future Maestro mobile e2e specs.

## Workspace baseline

- API tests use Jest and `@nestjs/testing`.
- Web tests use Vitest, React Testing Library, and Playwright.
- Mobile tests use `jest-expo`.
- Shared packages use Vitest smoke tests.

Keep tests close to the code under test and add at least one smoke or regression test for every future task.
