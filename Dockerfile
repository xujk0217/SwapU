FROM node:20-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/test-utils/package.json packages/test-utils/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm --filter @swapu/api db:generate
RUN pnpm --filter @swapu/api build
RUN pnpm --filter @swapu/api deploy --prod /prod

FROM node:20-slim AS runner
ENV NODE_ENV=production
ENV PORT=3001
WORKDIR /app
COPY --from=build /prod/node_modules ./node_modules
COPY --from=build /prod/package.json ./package.json
COPY --from=build /app/apps/api/dist ./dist
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]
