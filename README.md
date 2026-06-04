# SwapU

SwapU 是面向台灣大學生的二手交易與校園資源交換平台。此 repository 目前是 Wave 1 基礎 scaffold：包含 API、Web、Mobile 與共享套件，尚未加入實際產品功能。

## 技術堆疊

- Monorepo：pnpm workspace + TypeScript project references
- API：NestJS
- Web：Next.js App Router + TailwindCSS
- Mobile：Expo Router
- Shared：Zod 型別與共用測試工具
- Local infra：PostgreSQL 16 + Redis 7 via Docker Compose

## 快速開始

```bash
pnpm install
docker compose up -d postgres redis
pnpm smoke:local
```

PostgreSQL `5432` 與 Redis `6379` 會暴露在本機，方便資料庫 GUI、CLI 與未來 API 開發工具連線；請勿把 `.env.example` 以外的真實 secret commit 進 repository。

## Workspace

- `apps/api`：NestJS API scaffold
- `apps/web`：Next.js App Router scaffold
- `apps/mobile`：Expo Router scaffold
- `packages/shared`：Zod primitives placeholder
- `packages/config`：ESLint flat config、TypeScript base config、Prettier config
- `packages/test-utils`：共用測試 helper placeholder
