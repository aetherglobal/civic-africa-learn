# Build from the repo root: fly deploy (uses fly.toml there).
FROM node:24-slim
RUN corepack enable
WORKDIR /repo
COPY . .
# --ignore-scripts: the root prepare script (lefthook) needs git; esbuild ships prebuilt binaries.
RUN pnpm install --frozen-lockfile --ignore-scripts --filter api && pnpm --filter api build
WORKDIR /repo/apps/api
ENV NODE_ENV=production PORT=8080
EXPOSE 8080
CMD ["node", "dist/main.js"]
