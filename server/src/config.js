/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const path = require('node:path');
const crypto = require('node:crypto');

const SERVER_ROOT = path.resolve(__dirname, '..');

function parseTrustProxy(raw) {
  if (raw === undefined || raw === null) return false;
  const value = String(raw).trim();
  if (value === '' || value === '0' || value.toLowerCase() === 'false') return false;
  if (value.toLowerCase() === 'true') return true;
  if (/^\d+$/.test(value)) return Number(value);
  return value;
}

function resolveFromServerRoot(value) {
  return path.isAbsolute(value) ? path.normalize(value) : path.resolve(SERVER_ROOT, value);
}

function loadConfig(env = process.env) {
  const rawPort = env.PORT === undefined || env.PORT === '' ? '8080' : String(env.PORT).trim();
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`PORT 无效: ${env.PORT}`);
  }

  const rawDbPath = env.DB_PATH && env.DB_PATH.trim() ? env.DB_PATH.trim() : './data/leaderboard.db';
  const dbPath = rawDbPath === ':memory:' ? rawDbPath : resolveFromServerRoot(rawDbPath);

  const rawPublicDir = env.PUBLIC_DIR && env.PUBLIC_DIR.trim() ? env.PUBLIC_DIR.trim() : '../';
  const publicDir = resolveFromServerRoot(rawPublicDir);

  const hasFixedSalt = Boolean(env.IP_SALT && env.IP_SALT.trim());
  const ipSalt = hasFixedSalt ? env.IP_SALT : crypto.randomBytes(32).toString('hex');

  return {
    port,
    host: env.HOST && env.HOST.trim() ? env.HOST.trim() : '0.0.0.0',
    dbPath,
    publicDir,
    ipSalt,
    ipSaltIsRandom: !hasFixedSalt,
    trustProxy: parseTrustProxy(env.TRUST_PROXY),
    nodeEnv: env.NODE_ENV || 'development',
  };
}

module.exports = { SERVER_ROOT, loadConfig, parseTrustProxy };
