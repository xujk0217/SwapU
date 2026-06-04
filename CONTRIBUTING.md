# Contributing

## 開發流程

1. 使用 `pnpm install` 安裝 dependencies。
2. 複製 `.env.example` 作為本機設定參考，但不要 commit `.env` 或真實 secret。
3. 使用 `docker compose up -d postgres redis` 啟動本機基礎服務。
4. 提交前執行 `pnpm smoke:local`。

## Scope guardrails

- `apps/*` 不應互相 import；跨 app 共用內容放在 `packages/*`。
- 新增功能前先補測試或 smoke coverage。
- 不要新增未列入當前 task 的 app-level dependencies。
- 不要硬編碼 secret、token、密碼或 cloud credentials。
