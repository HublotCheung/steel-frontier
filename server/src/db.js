/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const DEFAULT_MIGRATIONS_DIR = path.resolve(__dirname, '..', 'migrations');

function ensureParentDirectory(dbPath) {
  if (dbPath === ':memory:') return;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

function applyMigrations(db, migrationsDir = DEFAULT_MIGRATIONS_DIR) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);

  if (!fs.existsSync(migrationsDir)) return;

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  const applied = new Set(
    db.prepare('SELECT version FROM schema_migrations').all().map((row) => row.version)
  );
  const record = db.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)');

  const runMigration = db.transaction((file) => {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    db.exec(sql);
    record.run(file, new Date().toISOString());
  });

  for (const file of files) {
    if (!applied.has(file)) runMigration(file);
  }
}

function openDatabase(dbPath) {
  ensureParentDirectory(dbPath);
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('busy_timeout = 5000');
  db.pragma('foreign_keys = ON');
  applyMigrations(db);
  return db;
}

module.exports = { openDatabase, applyMigrations, DEFAULT_MIGRATIONS_DIR };
