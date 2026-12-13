# syntax=docker/dockerfile:1

# ---- deps: install production dependencies ----
# better-sqlite3 is a native C++ module. If no prebuilt binary matches this Node
# version, npm compiles it, which needs python3, make and g++. These tools stay
# in this stage only; the final image just copies the finished node_modules.
FROM node:24-bookworm-slim AS deps
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---- runtime: small image, runs as the unprivileged "node" user ----
FROM node:24-bookworm-slim
ENV NODE_ENV=production \
    PORT=8080 \
    DB_PATH=/app/data/messages.db
WORKDIR /app

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
RUN mkdir -p /app/data && chown node:node /app/data

USER node
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:8080/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "src/server.js"]