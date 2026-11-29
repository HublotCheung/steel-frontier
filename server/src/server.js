/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const path = require('node:path');
const { loadConfig } = require('./config');
const { openDatabase } = require('./db');
const { createApp } = require('./app');

function main() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

  const config = loadConfig();
  const db = openDatabase(config.dbPath);
  const app = createApp({
    db,
    ipSalt: config.ipSalt,
    trustProxy: config.trustProxy,
    publicDir: config.publicDir,
  });

  const server = app.listen(config.port, config.host, () => {
    const address = server.address();
    const actualPort = address && typeof address === 'object' ? address.port : config.port;
    console.log(`[steel-frontier] 排行榜服务已启动: http://${config.host}:${actualPort}`);
    console.log(`[steel-frontier] SQLite: ${config.dbPath}`);
    console.log(`[steel-frontier] PUBLIC_DIR: ${config.publicDir}`);
    if (config.ipSaltIsRandom) {
      console.log('[steel-frontier] 未设置 IP_SALT，已使用进程随机盐（重启后 IP 哈希会变化）');
    }
  });

  server.on('error', (err) => {
    console.error('[steel-frontier] 启动失败:', err.message);
    try {
      db.close();
    } catch {
      // ignore
    }
    process.exit(1);
  });

  let stopping = false;
  const shutdown = (signal) => {
    if (stopping) return;
    stopping = true;
    console.log(`[steel-frontier] 收到 ${signal}，正在优雅关闭...`);

    const forceTimer = setTimeout(() => {
      console.error('[steel-frontier] 关闭超时，强制退出');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    if (app.locals.limiter && typeof app.locals.limiter.dispose === 'function') {
      app.locals.limiter.dispose();
    }
    if (typeof server.closeIdleConnections === 'function') server.closeIdleConnections();

    server.close((closeErr) => {
      clearTimeout(forceTimer);
      try {
        db.close();
      } catch (dbErr) {
        console.error('[steel-frontier] 关闭数据库失败:', dbErr.message);
      }
      if (closeErr) {
        console.error('[steel-frontier] 关闭 HTTP 服务失败:', closeErr.message);
        process.exit(1);
      }
      console.log('[steel-frontier] 已关闭');
      process.exit(0);
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  main();
}

module.exports = { main };
