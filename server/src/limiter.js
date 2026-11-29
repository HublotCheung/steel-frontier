/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const crypto = require('node:crypto');

const DAY_MS = 24 * 60 * 60 * 1000;

function normalizeIp(ip) {
  if (!ip) return 'unknown';
  return String(ip).replace(/^::ffff:/i, '');
}

function hashIp(ip, salt) {
  return crypto.createHmac('sha256', String(salt)).update(normalizeIp(ip)).digest('hex');
}

function utcDayKey(now) {
  return new Date(now).toISOString().slice(0, 10);
}

function secondsUntilNextUtcDay(now) {
  const current = new Date(now);
  const next = Date.UTC(
    current.getUTCFullYear(),
    current.getUTCMonth(),
    current.getUTCDate() + 1
  );
  return Math.max(1, Math.ceil((next - now) / 1000));
}

class RateLimiter {
  constructor({ windowMs = 10000, maxPerDay = 120, now = Date.now } = {}) {
    this.windowMs = windowMs;
    this.maxPerDay = maxPerDay;
    this.now = now;
    this.entries = new Map();
    this._timer = setInterval(() => this.prune(), 10 * 60 * 1000);
    if (typeof this._timer.unref === 'function') this._timer.unref();
  }

  check(key) {
    const now = this.now();
    const day = utcDayKey(now);
    let entry = this.entries.get(key);
    if (!entry) {
      entry = { last: Number.NEGATIVE_INFINITY, day, count: 0 };
      this.entries.set(key, entry);
    } else if (entry.day !== day) {
      entry.day = day;
      entry.count = 0;
    }

    const elapsed = now - entry.last;
    if (elapsed < this.windowMs) {
      return {
        allowed: false,
        reason: 'window',
        retryAfter: Math.max(1, Math.ceil((this.windowMs - elapsed) / 1000)),
      };
    }

    if (entry.count >= this.maxPerDay) {
      return {
        allowed: false,
        reason: 'daily',
        retryAfter: secondsUntilNextUtcDay(now),
      };
    }

    return {
      allowed: true,
      commit: () => {
        entry.last = now;
        entry.count += 1;
      },
    };
  }

  prune(now = this.now()) {
    const today = utcDayKey(now);
    for (const [key, entry] of this.entries) {
      if (now - entry.last > 7 * DAY_MS || (entry.day !== today && now - entry.last > DAY_MS)) {
        this.entries.delete(key);
      }
    }
  }

  dispose() {
    clearInterval(this._timer);
  }
}

module.exports = {
  RateLimiter,
  hashIp,
  normalizeIp,
  utcDayKey,
  secondsUntilNextUtcDay,
};
