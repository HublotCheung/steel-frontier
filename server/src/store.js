/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const PUBLIC_COLUMNS = `
  id, name, score, wave, difficulty, mode, kills,
  accuracy, duration_sec AS durationSec, created_at AS createdAt
`;

function buildFilters({ difficulty, mode }) {
  const clauses = [];
  const params = {};
  if (difficulty) {
    clauses.push('difficulty = @difficulty');
    params.difficulty = difficulty;
  }
  if (mode) {
    clauses.push('mode = @mode');
    params.mode = mode;
  }
  return {
    where: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

function createScoreStore(db) {
  const insertStmt = db.prepare(`
    INSERT INTO scores (
      name, score, wave, difficulty, mode, kills, accuracy,
      duration_sec, version, client_id, ip_hash, created_at
    ) VALUES (
      @name, @score, @wave, @difficulty, @mode, @kills, @accuracy,
      @durationSec, @version, @clientId, @ipHash, @createdAt
    )
  `);

  const selectById = db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM scores WHERE id = ?`);
  const totalStmt = db.prepare('SELECT COUNT(*) AS total FROM scores');
  const rankStmt = db.prepare(`
    SELECT COUNT(*) + 1 AS rank
    FROM scores
    WHERE difficulty = @difficulty
      AND mode = @mode
      AND (
        score > @score
        OR (score = @score AND wave > @wave)
        OR (
          score = @score
          AND wave = @wave
          AND (created_at < @createdAt OR (created_at = @createdAt AND id < @id))
        )
      )
  `);

  return {
    insert(record) {
      const result = insertStmt.run(record);
      return selectById.get(result.lastInsertRowid);
    },

    getById(id) {
      return selectById.get(id);
    },

    list({ difficulty, mode, limit }) {
      const { where, params } = buildFilters({ difficulty, mode });
      const stmt = db.prepare(`
        SELECT ${PUBLIC_COLUMNS}
        FROM scores
        ${where}
        ORDER BY score DESC, wave DESC, created_at ASC, id ASC
        LIMIT @limit
      `);
      return stmt.all({ ...params, limit });
    },

    count({ difficulty, mode }) {
      const { where, params } = buildFilters({ difficulty, mode });
      const stmt = db.prepare(`SELECT COUNT(*) AS total FROM scores ${where}`);
      return stmt.get(params).total;
    },

    countAll() {
      return totalStmt.get().total;
    },

    rank(entry) {
      return rankStmt.get({
        difficulty: entry.difficulty,
        mode: entry.mode,
        score: entry.score,
        wave: entry.wave,
        createdAt: entry.createdAt,
        id: entry.id,
      }).rank;
    },
  };
}

module.exports = { createScoreStore };
