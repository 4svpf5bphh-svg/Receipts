-- Initial schema for the asynchronous turn-based game post-office service.
-- All tables lead their PRIMARY KEY with room_code so lookups stay tight and indexed
-- without extra secondary indexes that would multiply D1 write counts.

CREATE TABLE IF NOT EXISTS rooms (
  code TEXT PRIMARY KEY,
  seed TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('lobby', 'active', 'finished')),
  max_players INTEGER NOT NULL CHECK (max_players BETWEEN 2 AND 6),
  player_count INTEGER NOT NULL CHECK (player_count BETWEEN 1 AND 6),
  turn INTEGER NOT NULL CHECK (turn >= 0),
  turn_ttl_ms INTEGER NOT NULL CHECK (turn_ttl_ms > 0),
  turn_opened_at INTEGER,
  turn_deadline INTEGER,
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  last_activity_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS players (
  room_code TEXT NOT NULL,
  seat INTEGER NOT NULL CHECK (seat BETWEEN 1 AND 6),
  nickname TEXT NOT NULL,
  nickname_norm TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in' CHECK (status IN ('in', 'out')),
  missed_streak INTEGER NOT NULL DEFAULT 0 CHECK (missed_streak >= 0),
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, seat),
  UNIQUE (room_code, nickname_norm),
  UNIQUE (room_code, key_hash),
  FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pending_choices (
  room_code TEXT NOT NULL,
  turn INTEGER NOT NULL CHECK (turn >= 1),
  seat INTEGER NOT NULL CHECK (seat BETWEEN 1 AND 6),
  choice_json TEXT NOT NULL,
  sealed_key_hash TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (room_code, turn, seat),
  FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS closed_turns (
  room_code TEXT NOT NULL,
  turn INTEGER NOT NULL CHECK (turn >= 1),
  opened_at INTEGER NOT NULL,
  closed_at INTEGER NOT NULL,
  close_reason TEXT NOT NULL CHECK (close_reason IN ('all_answered', 'deadline')),
  roll TEXT NOT NULL,
  results_json TEXT NOT NULL,
  PRIMARY KEY (room_code, turn),
  FOREIGN KEY (room_code) REFERENCES rooms(code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rejoin_codes (
  room_code TEXT NOT NULL,
  seat INTEGER NOT NULL CHECK (seat BETWEEN 1 AND 6),
  code_hash TEXT NOT NULL,
  issued_by_seat INTEGER NOT NULL CHECK (issued_by_seat BETWEEN 1 AND 6),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  used_key_hash TEXT,
  PRIMARY KEY (room_code, seat),
  FOREIGN KEY (room_code, seat) REFERENCES players(room_code, seat) ON DELETE CASCADE
);
