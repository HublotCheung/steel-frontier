-- 钢铁前线排行榜：初始表结构
-- 迁移文件按文件名顺序执行，已执行的版本记录在 schema_migrations 表中。

CREATE TABLE IF NOT EXISTS scores (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL,
  score        INTEGER NOT NULL,
  wave         INTEGER NOT NULL,
  difficulty   TEXT    NOT NULL CHECK (difficulty IN ('easy', 'normal', 'hard', 'hell')),
  mode         TEXT    NOT NULL CHECK (mode IN ('solo', 'coop')),
  kills        INTEGER NOT NULL,
  accuracy     REAL    NOT NULL,
  duration_sec INTEGER NOT NULL,
  version      TEXT    NOT NULL,
  client_id    TEXT,
  ip_hash      TEXT    NOT NULL,
  created_at   TEXT    NOT NULL
);

-- 排行榜主查询：难度 + 模式筛选，按分数、波次、时间排序
CREATE INDEX IF NOT EXISTS idx_scores_leaderboard
  ON scores (difficulty, mode, score DESC, wave DESC, created_at ASC);

-- 便于按时间做数据清理 / 统计
CREATE INDEX IF NOT EXISTS idx_scores_created_at
  ON scores (created_at);
