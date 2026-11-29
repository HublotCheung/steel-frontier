# syntax=docker/dockerfile:1

# ---- 依赖构建阶段 ----
FROM node:22-bookworm-slim AS deps
WORKDIR /app

# 仅在 better-sqlite3 没有可用预编译包时才需要现场编译
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---- 运行阶段 ----
FROM node:22-bookworm-slim AS runtime

ENV NODE_ENV=production \
    PORT=8080 \
    DB_PATH=/data/leaderboard.db \
    PUBLIC_DIR=/app/public \
    TRUST_PROXY=1

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends gosu \
  && rm -rf /var/lib/apt/lists/* \
  && mkdir -p /data /app/public \
  && chown -R node:node /data

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY migrations ./migrations
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 8080
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# 以 root 启动，修正挂载卷权限后自动降权为 node 用户运行
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "src/server.js"]
