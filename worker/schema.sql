CREATE TABLE IF NOT EXISTS users (
  openid TEXT PRIMARY KEY,
  nick_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY,
  openid TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'daily',
  target_days INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  archived_at TEXT,
  is_public INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS checkins (
  id TEXT PRIMARY KEY,
  openid TEXT NOT NULL,
  habit_id TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(openid, habit_id, date)
);

CREATE TABLE IF NOT EXISTS friendships (
  id TEXT PRIMARY KEY,
  from_id TEXT NOT NULL,
  to_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  responded_at TEXT
);

CREATE TABLE IF NOT EXISTS encouragements (
  id TEXT PRIMARY KEY,
  from_id TEXT NOT NULL,
  from_nick_name TEXT NOT NULL,
  from_avatar_url TEXT,
  to_id TEXT NOT NULL,
  habit_id TEXT NOT NULL,
  habit_name TEXT NOT NULL,
  date TEXT NOT NULL,
  emoji TEXT NOT NULL,
  text TEXT,
  created_at TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  UNIQUE(from_id, to_id, habit_id, date)
);
