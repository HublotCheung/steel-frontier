/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
  }
}

const DIFFICULTIES = ['easy', 'normal', 'hard', 'hell'];
const MODES = ['solo', 'coop'];
const DIFFICULTY_SET = new Set(DIFFICULTIES);
const MODE_SET = new Set(MODES);

const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/g;
const ANGLE_BRACKETS = /[<>]/g;

function charLength(value) {
  return Array.from(value).length;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requireInteger(value, field, min, max) {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new ValidationError(`${field} 必须是整数`);
  }
  if (value < min || value > max) {
    throw new ValidationError(`${field} 必须在 ${min} 到 ${max} 之间`);
  }
  return value;
}

function requireEnum(value, field, allowed) {
  if (typeof value !== 'string' || !allowed.has(value)) {
    throw new ValidationError(`${field} 必须是 ${Array.from(allowed).join('|')} 之一`);
  }
  return value;
}

function validateName(raw) {
  if (typeof raw !== 'string') throw new ValidationError('name 必须是字符串');
  const name = raw
    .replace(CONTROL_CHARS, '')
    .replace(ANGLE_BRACKETS, '')
    .replace(/\s+/g, ' ')
    .trim();
  const length = charLength(name);
  if (length < 1 || length > 16) {
    throw new ValidationError('name 长度必须在 1 到 16 个字符之间');
  }
  return name;
}

function validateVersion(raw) {
  if (typeof raw !== 'string') throw new ValidationError('version 必须是字符串');
  const version = raw.replace(CONTROL_CHARS, '').replace(ANGLE_BRACKETS, '').trim();
  const length = charLength(version);
  if (length < 1 || length > 20) {
    throw new ValidationError('version 长度必须在 1 到 20 个字符之间');
  }
  return version;
}

function validateClientId(raw) {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== 'string') throw new ValidationError('clientId 必须是字符串');
  const clientId = raw.replace(CONTROL_CHARS, '').trim();
  if (!clientId) return null;
  if (charLength(clientId) > 64) throw new ValidationError('clientId 长度不能超过 64 个字符');
  return clientId;
}

function validateAccuracy(raw) {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    throw new ValidationError('accuracy 必须是 0 到 100 之间的数字');
  }
  const clamped = Math.min(100, Math.max(0, raw));
  return Math.round(clamped * 10) / 10;
}

function validateScoreSubmission(body) {
  if (!isPlainObject(body)) throw new ValidationError('请求体必须是 JSON 对象');

  const name = validateName(body.name);
  const score = requireInteger(body.score, 'score', 0, 5000000);
  const wave = requireInteger(body.wave, 'wave', 1, 300);
  const difficulty = requireEnum(body.difficulty, 'difficulty', DIFFICULTY_SET);
  const mode = requireEnum(body.mode, 'mode', MODE_SET);
  const kills = requireInteger(body.kills, 'kills', 0, 50000);
  const accuracy = validateAccuracy(body.accuracy);
  const durationSec = requireInteger(body.durationSec, 'durationSec', 10, 86400);
  const version = validateVersion(body.version);
  const clientId = validateClientId(body.clientId);

  const maxKills = durationSec * 40 + 200;
  if (kills > maxKills) {
    throw new ValidationError(`kills 与 durationSec 不匹配（上限 ${maxKills}）`);
  }
  const maxWave = durationSec / 5 + 50;
  if (wave > maxWave) {
    throw new ValidationError(`wave 与 durationSec 不匹配（上限 ${Math.floor(maxWave)}）`);
  }

  return {
    name,
    score,
    wave,
    difficulty,
    mode,
    kills,
    accuracy,
    durationSec,
    version,
    clientId,
  };
}

function readSingleQueryValue(value, field) {
  if (Array.isArray(value)) throw new ValidationError(`${field} 只能指定一次`);
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string') throw new ValidationError(`${field} 参数无效`);
  return value;
}

function parseLeaderboardQuery(query) {
  const source = query || {};

  const difficulty = readSingleQueryValue(source.difficulty, 'difficulty');
  if (difficulty !== undefined && difficulty !== 'all' && !DIFFICULTY_SET.has(difficulty)) {
    throw new ValidationError(`difficulty 必须是 ${DIFFICULTIES.join('|')}|all 之一`);
  }

  const mode = readSingleQueryValue(source.mode, 'mode');
  if (mode !== undefined && mode !== 'all' && !MODE_SET.has(mode)) {
    throw new ValidationError(`mode 必须是 ${MODES.join('|')}|all 之一`);
  }

  const rawLimit = readSingleQueryValue(source.limit, 'limit');
  let limit = 50;
  if (rawLimit !== undefined) {
    if (!/^\d+$/.test(rawLimit)) throw new ValidationError('limit 必须是 1 到 100 之间的整数');
    limit = Number(rawLimit);
    if (limit < 1 || limit > 100) {
      throw new ValidationError('limit 必须是 1 到 100 之间的整数');
    }
  }

  return {
    difficulty: difficulty === undefined || difficulty === 'all' ? undefined : difficulty,
    mode: mode === undefined || mode === 'all' ? undefined : mode,
    limit,
  };
}

module.exports = {
  ValidationError,
  DIFFICULTIES,
  MODES,
  validateScoreSubmission,
  parseLeaderboardQuery,
  validateName,
  validateAccuracy,
};
