/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');

const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { RateLimiter, hashIp } = require('../src/limiter');

const silentLogger = { log() {}, warn() {}, error() {} };

let tmpDir;
let db;
let app;
let server;
let baseUrl;
let ipSeq = 0;

function nextIp() {
  ipSeq += 1;
  return `10.20.${Math.floor(ipSeq / 250)}.${(ipSeq % 250) + 1}`;
}

function validPayload(overrides = {}) {
  return {
    name: '测试玩家',
    score: 12000,
    wave: 12,
    difficulty: 'normal',
    mode: 'solo',
    kills: 300,
    accuracy: 82.34,
    durationSec: 420,
    version: '2.0.0',
    ...overrides,
  };
}

async function request(pathname, options = {}) {
  const response = await fetch(baseUrl + pathname, options);
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: response.status, headers: response.headers, body, text };
}

async function submit(payload, ip = nextIp()) {
  return request('/api/scores', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': ip,
    },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  });
}

async function closeServer(target) {
  if (!target || !target.listening) return;
  if (typeof target.closeAllConnections === 'function') target.closeAllConnections();
  await new Promise((resolve) => target.close(resolve));
}

async function startServer(targetApp) {
  const instance = http.createServer(targetApp);
  instance.listen(0, '127.0.0.1');
  await once(instance, 'listening');
  return { instance, url: `http://127.0.0.1:${instance.address().port}` };
}

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-leaderboard-test-'));
  db = openDatabase(path.join(tmpDir, 'leaderboard.db'));
  app = createApp({
    db,
    ipSalt: 'test-salt',
    trustProxy: 1,
    publicDir: null,
    logger: silentLogger,
  });
  const started = await startServer(app);
  server = started.instance;
  baseUrl = started.url;
});

after(async () => {
  app?.locals?.limiter?.dispose();
  await closeServer(server);
  if (db) db.close();
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('GET /health 返回健康状态与 CORS 头', async () => {
  const { status, body, headers } = await request('/health', {
    headers: { Origin: 'null' },
  });
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body).sort(), ['ok', 'service', 'time']);
  assert.equal(body.ok, true);
  assert.equal(body.service, 'steel-frontier-leaderboard');
  assert.match(body.time, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  assert.equal(headers.get('access-control-allow-origin'), '*');
});

test('初始数据库为空，排行榜不会返回假数据', async () => {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM scores').get();
  assert.equal(n, 0);

  for (const query of [
    '',
    '?difficulty=normal',
    '?mode=solo',
    '?difficulty=hell&mode=coop',
  ]) {
    const { status, body } = await request(`/api/leaderboard${query}`);
    assert.equal(status, 200);
    assert.deepEqual(body.entries, []);
    assert.equal(body.total, 0);
  }
});

test('OPTIONS 预检允许 file://（Origin: null）与 JSON 请求', async () => {
  const { status, headers } = await request('/api/scores', {
    method: 'OPTIONS',
    headers: {
      Origin: 'null',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  assert.equal(status, 204);
  assert.equal(headers.get('access-control-allow-origin'), '*');
  assert.match(headers.get('access-control-allow-methods'), /POST/);
  assert.match(headers.get('access-control-allow-headers'), /content-type/);
  assert.equal(headers.get('access-control-max-age'), '86400');
});

test('非法提交返回 400 且不写入数据库', async () => {
  const invalidCases = [
    { name: '' },
    { name: 'x'.repeat(17) },
    { score: 5000001 },
    { score: 1.5 },
    { wave: 0 },
    { wave: 301 },
    { difficulty: 'insane' },
    { mode: 'pvp' },
    { kills: -1 },
    { kills: 50001 },
    { accuracy: '99' },
    { durationSec: 9 },
    { durationSec: 86401 },
    { version: '' },
    { version: 123 },
    { name: '<><>' },
    { durationSec: 10, wave: 5, kills: 601 },
    { durationSec: 60, wave: 63 },
    { difficulty: undefined },
  ];

  for (const overrides of invalidCases) {
    const { status, body } = await submit(validPayload(overrides));
    assert.equal(status, 400, `应拒绝: ${JSON.stringify(overrides)}`);
    assert.equal(typeof body.error, 'string');
  }

  const payment = validPayload({ score: 999999999 });
  const { status } = await submit(payment);
  assert.equal(status, 400);

  const { n } = db.prepare('SELECT COUNT(*) AS n FROM scores').get();
  assert.equal(n, 0);
});

test('畸形 JSON 与超大请求体被拒绝', async () => {
  const malformed = await submit('{"name": "oops"', nextIp());
  assert.equal(malformed.status, 400);
  assert.equal(typeof malformed.body.error, 'string');

  const tooLarge = await submit(
    JSON.stringify(validPayload({ name: 'x'.repeat(20000) })),
    nextIp()
  );
  assert.equal(tooLarge.status, 413);
  assert.equal(typeof tooLarge.body.error, 'string');
});

test('合法提交返回 201、rank=1，并清洗入库字段', async () => {
  const payload = validPayload({
    name: '  <Ace>\u0000  ',
    score: 54321,
    wave: 20,
    difficulty: 'easy',
    mode: 'coop',
    kills: 500,
    accuracy: 87.456,
    durationSec: 600,
    version: '1.3.0',
    clientId: 'client-abc',
  });

  const { status, body } = await submit(payload, '198.51.100.10');
  assert.equal(status, 201);
  assert.equal(body.rank, 1);

  const entry = body.entry;
  assert.deepEqual(Object.keys(entry).sort(), [
    'accuracy',
    'createdAt',
    'difficulty',
    'durationSec',
    'id',
    'kills',
    'mode',
    'name',
    'score',
    'wave',
  ]);
  assert.equal(entry.name, 'Ace');
  assert.equal(entry.score, 54321);
  assert.equal(entry.wave, 20);
  assert.equal(entry.difficulty, 'easy');
  assert.equal(entry.mode, 'coop');
  assert.equal(entry.kills, 500);
  assert.equal(entry.accuracy, 87.5);
  assert.equal(entry.durationSec, 600);
  assert.equal(Number.isInteger(entry.id), true);
  assert.match(entry.createdAt, /^\d{4}-\d{2}-\d{2}T/);

  const row = db.prepare('SELECT * FROM scores WHERE id = ?').get(entry.id);
  assert.equal(row.name, 'Ace');
  assert.equal(row.score, 54321);
  assert.equal(row.accuracy, 87.5);
  assert.equal(row.duration_sec, 600);
  assert.equal(row.version, '1.3.0');
  assert.equal(row.client_id, 'client-abc');
  assert.equal(row.ip_hash.length, 64);
  assert.match(row.ip_hash, /^[0-9a-f]{64}$/);
  assert.notEqual(row.ip_hash, '198.51.100.10');
  assert.equal(row.ip_hash.includes('198.51.100.10'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(entry, 'ip_hash'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(entry, 'ipHash'), false);
});

test('accuracy 会被截断到 0..100 并保留一位小数', async () => {
  const high = await submit(
    validPayload({
      name: '高精度',
      score: 100,
      difficulty: 'easy',
      mode: 'coop',
      accuracy: 150,
    })
  );
  assert.equal(high.status, 201);
  assert.equal(high.body.entry.accuracy, 100);

  const low = await submit(
    validPayload({
      name: '低精度',
      score: 50,
      difficulty: 'easy',
      mode: 'coop',
      accuracy: -12.3,
    })
  );
  assert.equal(low.status, 201);
  assert.equal(low.body.entry.accuracy, 0);
});

test('排行榜按分数、波次、时间排序并支持筛选与 limit', async () => {
  const entries = [
    { name: 'A', score: 7000, wave: 8 },
    { name: 'B', score: 9000, wave: 10 },
    { name: 'C', score: 7000, wave: 12 },
    { name: 'D', score: 9000, wave: 10 },
  ];
  const submitted = [];
  for (const entry of entries) {
    const result = await submit(
      validPayload({
        ...entry,
        difficulty: 'normal',
        mode: 'solo',
        durationSec: 300,
        kills: 100,
      })
    );
    assert.equal(result.status, 201);
    submitted.push(result.body.entry);
  }

  const { status, body } = await request('/api/leaderboard?difficulty=normal&mode=solo');
  assert.equal(status, 200);
  assert.equal(body.total, 4);
  assert.deepEqual(
    body.entries.map((entry) => entry.name),
    ['B', 'D', 'C', 'A']
  );
  assert.equal(body.entries[0].score, 9000);
  assert.equal(body.entries[2].wave, 12);
  assert.ok(submitted[1].id < submitted[3].id);

  const limited = await request('/api/leaderboard?difficulty=normal&mode=solo&limit=2');
  assert.equal(limited.body.entries.length, 2);
  assert.equal(limited.body.total, 4);

  const allFilter = await request('/api/leaderboard?difficulty=all&mode=all&limit=100');
  assert.equal(allFilter.status, 200);
  assert.equal(allFilter.body.total >= 7, true);

  const hard = await submit(
    validPayload({
      name: 'HardOne',
      score: 12345,
      wave: 30,
      difficulty: 'hard',
      mode: 'solo',
      durationSec: 900,
      kills: 600,
    })
  );
  assert.equal(hard.status, 201);

  const hardFilter = await request('/api/leaderboard?difficulty=hard');
  assert.equal(hardFilter.body.total, 1);
  assert.equal(hardFilter.body.entries[0].name, 'HardOne');

  const soloFilter = await request('/api/leaderboard?mode=solo&limit=100');
  assert.equal(soloFilter.body.total, 5);
});

test('POST 返回的 rank 对应其 difficulty+mode 组内名次', async () => {
  const group = { difficulty: 'hell', mode: 'solo', durationSec: 300, kills: 100 };
  const first = await submit(validPayload({ ...group, name: 'R1', score: 1000, wave: 5 }));
  assert.equal(first.status, 201);
  assert.equal(first.body.rank, 1);

  const second = await submit(validPayload({ ...group, name: 'R2', score: 5000, wave: 5 }));
  assert.equal(second.body.rank, 1);

  const third = await submit(validPayload({ ...group, name: 'R3', score: 3000, wave: 5 }));
  assert.equal(third.body.rank, 2);

  const fourth = await submit(validPayload({ ...group, name: 'R4', score: 5000, wave: 8 }));
  assert.equal(fourth.body.rank, 1);

  const fifth = await submit(validPayload({ ...group, name: 'R5', score: 5000, wave: 8 }));
  assert.equal(fifth.body.rank, 2);

  const list = await request('/api/leaderboard?difficulty=hell&mode=solo');
  assert.deepEqual(
    list.body.entries.map((entry) => entry.name),
    ['R4', 'R5', 'R2', 'R3', 'R1']
  );
  assert.equal(list.body.total, 5);
});

test('限流：同一 IP 10 秒内只能提交一次，不同 IP 互不影响', async () => {
  const ip = '198.51.100.77';
  const payload = validPayload({ difficulty: 'easy', mode: 'coop', score: 777 });

  const first = await submit(payload, ip);
  assert.equal(first.status, 201);

  const second = await submit(payload, ip);
  assert.equal(second.status, 429);
  assert.equal(Number.isInteger(second.body.retryAfter), true);
  assert.equal(second.body.retryAfter >= 1 && second.body.retryAfter <= 10, true);
  assert.equal(second.headers.get('retry-after'), String(second.body.retryAfter));

  const other = await submit(payload, '198.51.100.78');
  assert.equal(other.status, 201);
});

test('RateLimiter 每日上限与窗口逻辑（假时钟）', () => {
  let now = Date.UTC(2026, 0, 1, 0, 0, 0);
  const limiter = new RateLimiter({
    windowMs: 10000,
    maxPerDay: 3,
    now: () => now,
  });

  try {
    const first = limiter.check('hashed-ip');
    assert.equal(first.allowed, true);
    first.commit();

    const blocked = limiter.check('hashed-ip');
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.reason, 'window');
    assert.equal(blocked.retryAfter, 10);

    now += 10000;
    const second = limiter.check('hashed-ip');
    assert.equal(second.allowed, true);
    second.commit();

    now += 10000;
    const third = limiter.check('hashed-ip');
    assert.equal(third.allowed, true);
    third.commit();

    now += 10000;
    const daily = limiter.check('hashed-ip');
    assert.equal(daily.allowed, false);
    assert.equal(daily.reason, 'daily');
    assert.equal(daily.retryAfter > 0 && daily.retryAfter <= 86400, true);

    now = Date.UTC(2026, 0, 2, 0, 0, 1);
    const nextDay = limiter.check('hashed-ip');
    assert.equal(nextDay.allowed, true);
    nextDay.commit();
  } finally {
    limiter.dispose();
  }
});

test('IP 哈希稳定、加盐不同且不暴露原始 IP', () => {
  assert.equal(hashIp('::ffff:1.2.3.4', 'salt-a'), hashIp('1.2.3.4', 'salt-a'));
  assert.notEqual(hashIp('1.2.3.4', 'salt-a'), hashIp('1.2.3.4', 'salt-b'));
  assert.match(hashIp('1.2.3.4', 'salt-a'), /^[0-9a-f]{64}$/);
  assert.equal(hashIp('1.2.3.4', 'salt-a').includes('1.2.3.4'), false);
});

test('非法查询参数返回 400', async () => {
  const queries = [
    '?difficulty=insane',
    '?mode=pvp',
    '?limit=0',
    '?limit=101',
    '?limit=1.5',
    '?limit=abc',
    '?difficulty=easy&difficulty=normal',
  ];
  for (const query of queries) {
    const { status, body } = await request(`/api/leaderboard${query}`);
    assert.equal(status, 400, `应拒绝查询: ${query}`);
    assert.equal(typeof body.error, 'string');
  }

  const defaults = await request('/api/leaderboard?limit=');
  assert.equal(defaults.status, 200);
  assert.equal(defaults.body.entries.length <= 50, true);
});

test('静态托管：index 与资源可访问，/api 与 /health 不被抢占，敏感路径被拦截', async () => {
  const publicDir = path.join(tmpDir, 'public');
  fs.mkdirSync(path.join(publicDir, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(publicDir, 'server'), { recursive: true });
  fs.writeFileSync(
    path.join(publicDir, 'index.html'),
    '<!doctype html><html><title>Steel Frontier</title></html>'
  );
  fs.writeFileSync(path.join(publicDir, 'assets', 'game.js'), 'console.log("game");');
  fs.writeFileSync(path.join(publicDir, 'server', 'secret.txt'), 'secret');
  fs.writeFileSync(path.join(publicDir, 'leaderboard.db'), 'fake-db');
  fs.mkdirSync(path.join(publicDir, 'api'), { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'api', 'leaderboard'), 'shadowed');

  const staticApp = createApp({
    db,
    ipSalt: 'static-salt',
    trustProxy: 1,
    publicDir,
    logger: silentLogger,
  });

  const { instance, url } = await startServer(staticApp);
  try {
    const index = await fetch(`${url}/`);
    assert.equal(index.status, 200);
    assert.match(await index.text(), /Steel Frontier/);

    const asset = await fetch(`${url}/assets/game.js`);
    assert.equal(asset.status, 200);
    assert.match(await asset.text(), /game/);

    const health = await fetch(`${url}/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).service, 'steel-frontier-leaderboard');

    const leaderboard = await fetch(`${url}/api/leaderboard`);
    assert.equal(leaderboard.status, 200);
    assert.equal(Array.isArray((await leaderboard.json()).entries), true);

    const shadowed = await fetch(`${url}/api/leaderboard?difficulty=all`);
    assert.equal(shadowed.status, 200);

    const blockedServer = await fetch(`${url}/server/secret.txt`);
    assert.equal(blockedServer.status, 404);

    const blockedDb = await fetch(`${url}/leaderboard.db`);
    assert.equal(blockedDb.status, 404);

    const apiNotFound = await fetch(`${url}/api/nope`);
    assert.equal(apiNotFound.status, 404);
    assert.equal((await apiNotFound.json()).error, '接口不存在');
  } finally {
    staticApp.locals.limiter.dispose();
    await closeServer(instance);
  }
});

test('PUBLIC_DIR 不存在时跳过静态托管且 API 正常', async () => {
  const missingApp = createApp({
    db,
    ipSalt: 'missing-salt',
    publicDir: path.join(tmpDir, 'does-not-exist'),
    logger: silentLogger,
  });
  const { instance, url } = await startServer(missingApp);
  try {
    const root = await fetch(`${url}/`);
    assert.equal(root.status, 404);
    assert.equal((await root.json()).error, 'Not Found');

    const health = await fetch(`${url}/health`);
    assert.equal(health.status, 200);
  } finally {
    missingApp.locals.limiter.dispose();
    await closeServer(instance);
  }
});
