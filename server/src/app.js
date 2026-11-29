/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const { ValidationError, validateScoreSubmission, parseLeaderboardQuery } = require('./validation');
const { createScoreStore } = require('./store');
const { RateLimiter, hashIp } = require('./limiter');

const SERVICE_NAME = 'steel-frontier-leaderboard';
const MAX_JSON_BODY = '16kb';

const BLOCKED_STATIC_SEGMENTS = new Set(['server', 'node_modules', '.git']);
const BLOCKED_STATIC_SUFFIXES = ['.db', '.db-wal', '.db-shm', '.env'];

function corsMiddleware(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Expose-Headers', 'Retry-After');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
    const requestedHeaders = req.headers['access-control-request-headers'];
    res.setHeader(
      'Access-Control-Allow-Headers',
      typeof requestedHeaders === 'string' && requestedHeaders ? requestedHeaders : 'Content-Type'
    );
    res.setHeader('Access-Control-Max-Age', '86400');
    return res.status(204).end();
  }
  return next();
}

function mountStatic(app, publicDir, logger) {
  const root = path.resolve(publicDir);
  let stats;
  try {
    stats = fs.statSync(root);
  } catch {
    logger.warn(`[steel-frontier] PUBLIC_DIR 不存在，已跳过静态托管: ${root}`);
    return;
  }
  if (!stats.isDirectory()) {
    logger.warn(`[steel-frontier] PUBLIC_DIR 不是目录，已跳过静态托管: ${root}`);
    return;
  }

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    let pathname;
    try {
      pathname = decodeURIComponent(req.path);
    } catch {
      return res.status(400).json({ error: '路径无效' });
    }
    const lower = pathname.toLowerCase();
    const segments = lower.split('/').filter(Boolean);
    if (
      segments.some((segment) => BLOCKED_STATIC_SEGMENTS.has(segment)) ||
      BLOCKED_STATIC_SUFFIXES.some((suffix) => lower.endsWith(suffix))
    ) {
      return res.status(404).json({ error: 'Not Found' });
    }
    return next();
  });

  app.use(
    express.static(root, {
      index: 'index.html',
      dotfiles: 'ignore',
      fallthrough: true,
      etag: true,
      maxAge: '5m',
      setHeaders(res, filePath) {
        if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
      },
    })
  );

  logger.log(`[steel-frontier] 静态托管目录: ${root}`);
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: '请求体超过 16KB 限制' });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON 格式无效' });
  }
  if (err && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: '请求无效' });
  }

  console.error('[steel-frontier] 未处理错误:', err && err.stack ? err.stack : err);
  return res.status(500).json({ error: '服务器内部错误' });
}

function createApp({
  db,
  ipSalt,
  trustProxy = false,
  publicDir = null,
  limiter,
  logger = console,
} = {}) {
  if (!db) throw new Error('createApp 需要传入已打开的数据库实例');
  if (!ipSalt) throw new Error('createApp 需要传入 ipSalt');

  const store = createScoreStore(db);
  const rateLimiter = limiter || new RateLimiter();

  const app = express();
  app.disable('x-powered-by');
  if (trustProxy !== false) app.set('trust proxy', trustProxy);

  app.use(corsMiddleware);
  app.use(
    helmet({
      // 单文件游戏大量使用内联脚本/样式，默认 CSP 会导致静态托管时白屏。
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(express.json({ limit: MAX_JSON_BODY, strict: true }));

  app.use((req, res, next) => {
    const p = req.path;
    if (p === '/health' || p === '/api' || p.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  app.get('/health', (req, res) => {
    res.status(200).json({
      ok: true,
      service: SERVICE_NAME,
      time: new Date().toISOString(),
    });
  });

  app.get('/api/leaderboard', (req, res) => {
    const { difficulty, mode, limit } = parseLeaderboardQuery(req.query);
    const entries = store.list({ difficulty, mode, limit });
    const total = store.count({ difficulty, mode });
    res.status(200).json({ entries, total });
  });

  app.post('/api/scores', (req, res) => {
    const payload = validateScoreSubmission(req.body);

    const ipHash = hashIp(req.ip, ipSalt);
    const decision = rateLimiter.check(ipHash);
    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfter));
      return res.status(429).json({
        error:
          decision.reason === 'daily'
            ? '该 IP 今日提交次数已达上限'
            : '提交过于频繁，请稍后再试',
        retryAfter: decision.retryAfter,
      });
    }

    const createdAt = new Date().toISOString();
    const entry = store.insert({
      ...payload,
      clientId: payload.clientId ?? null,
      ipHash,
      createdAt,
    });
    decision.commit();

    const rank = store.rank(entry);
    return res.status(201).json({ entry, rank });
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: '接口不存在' });
  });

  if (publicDir) mountStatic(app, publicDir, logger);

  app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  app.use(errorHandler);

  app.locals.db = db;
  app.locals.store = store;
  app.locals.limiter = rateLimiter;
  return app;
}

module.exports = { createApp, SERVICE_NAME, MAX_JSON_BODY };
