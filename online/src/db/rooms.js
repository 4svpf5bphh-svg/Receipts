// D1 queries for room creation, joining, starting, and status reads.

import { MAX_ROOMS, STALE_DELETE_LIMIT, STALE_ROOM_MS } from "../constants.js";
import { generateRoll } from "../crypto.js";
import {
  buildCleanupPendingStatement,
  buildLazyExpireForPlayer,
  playersDetailQuery,
  roomStateQuery,
} from "./turns-sql.js";

// 1 DB call (atomic batch of 3 statements):
// cleans up to 5 stale rooms (>60d idle, no future deadline), enforces 200-room cap, inserts room + seat 1.
export async function createRoom(
  db,
  { code, seed, maxPlayers, turnTtlMs, nickname, nicknameNorm, keyHash, now }
) {
  const staleCutoff = now - STALE_ROOM_MS;
  const results = await db.batch([
    db
      .prepare(
        `DELETE FROM rooms
         WHERE code IN (
           SELECT code FROM rooms
           WHERE last_activity_at < ?1
             AND (turn_deadline IS NULL OR turn_deadline <= ?2)
           ORDER BY last_activity_at ASC
           LIMIT ?3
         )`
      )
      .bind(staleCutoff, now, STALE_DELETE_LIMIT),
    db
      .prepare(
        `INSERT INTO rooms (
           code, seed, status, max_players, player_count, turn,
           turn_ttl_ms, turn_opened_at, turn_deadline, version, created_at, last_activity_at
         )
         SELECT ?1, ?2, 'lobby', ?3, 1, 0, ?4, NULL, NULL, 1, ?5, ?5
         WHERE (SELECT COUNT(*) FROM rooms) < ?6`
      )
      .bind(code, seed, maxPlayers, turnTtlMs, now, MAX_ROOMS),
    db
      .prepare(
        `INSERT INTO players (
           room_code, seat, nickname, nickname_norm, key_hash, status, missed_streak, joined_at
         )
         SELECT ?1, 1, ?2, ?3, ?4, 'in', 0, ?5
         WHERE EXISTS (SELECT 1 FROM rooms WHERE code = ?1 AND seed = ?6)
           AND NOT EXISTS (SELECT 1 FROM players WHERE room_code = ?1)`
      )
      .bind(code, nickname, nicknameNorm, keyHash, now, seed),
  ]);

  return {
    created: (results[1].meta?.changes || 0) > 0,
    deletedStale: results[0].meta?.changes || 0,
  };
}

// 1 DB call (atomic batch of 4 statements):
// supports idempotent key replay (even when full/started), lowest free seat assignment, and auto-start.
export async function joinRoom(db, { code, nickname, nicknameNorm, keyHash, now }) {
  const results = await db.batch([
    db
      .prepare(
        `INSERT OR IGNORE INTO players (
           room_code, seat, nickname, nickname_norm, key_hash, status, missed_streak, joined_at
         )
         SELECT
           r.code,
           (
             SELECT MIN(column1)
             FROM (VALUES (1), (2), (3), (4), (5), (6))
             WHERE column1 <= r.max_players
               AND NOT EXISTS (
                 SELECT 1 FROM players p WHERE p.room_code = r.code AND p.seat = column1
               )
           ),
           ?2, ?3, ?4, 'in', 0, ?5
         FROM rooms r
         WHERE r.code = ?1
           AND r.status = 'lobby'
           AND r.player_count < r.max_players
           AND NOT EXISTS (SELECT 1 FROM players p WHERE p.room_code = r.code AND p.key_hash = ?4)`
      )
      .bind(code, nickname, nicknameNorm, keyHash, now),
    db
      .prepare(
        `UPDATE rooms
         SET
           player_count = (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code),
           status = CASE
             WHEN (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code) >= max_players
             THEN 'active' ELSE 'lobby'
           END,
           turn = CASE
             WHEN (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code) >= max_players
             THEN 1 ELSE 0
           END,
           turn_opened_at = CASE
             WHEN (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code) >= max_players
             THEN ?2 ELSE NULL
           END,
           turn_deadline = CASE
             WHEN (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code) >= max_players
             THEN ?2 + turn_ttl_ms ELSE NULL
           END,
           version = version + 1,
           last_activity_at = ?2
         WHERE code = ?1
           AND status = 'lobby'
           AND (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code) > player_count`
      )
      .bind(code, now),
    db
      .prepare(
        `SELECT
           r.code, r.seed, r.status, r.max_players, r.player_count, r.turn,
           r.turn_ttl_ms, r.turn_opened_at, r.turn_deadline, r.version,
           (SELECT MIN(p.seat) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS host_seat,
           (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS joined_seat,
           (SELECT p.nickname FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS joined_nickname,
           (SELECT EXISTS(SELECT 1 FROM players p WHERE p.room_code = r.code AND p.nickname_norm = ?3)) AS nickname_exists
         FROM rooms r
         WHERE r.code = ?1`
      )
      .bind(code, keyHash, nicknameNorm),
    db
      .prepare(`SELECT seat, nickname, status FROM players WHERE room_code = ?1 ORDER BY seat ASC`)
      .bind(code),
  ]);

  return {
    inserted: (results[0].meta?.changes || 0) > 0,
    room: results[2].results[0] || null,
    players: results[3].results || [],
  };
}

// 1 DB call (atomic batch of 3 statements).
export async function startRoom(db, { code, keyHash, now }) {
  const results = await db.batch([
    db
      .prepare(
        `UPDATE rooms
         SET
           status = 'active',
           turn = 1,
           turn_opened_at = ?3,
           turn_deadline = ?3 + turn_ttl_ms,
           version = version + 1,
           last_activity_at = ?3
         WHERE code = ?1
           AND status = 'lobby'
           AND player_count >= 2
           AND EXISTS (
             SELECT 1 FROM players p
             WHERE p.room_code = rooms.code
               AND p.status = 'in'
               AND p.key_hash = ?2
               AND p.seat = (
                 SELECT MIN(p2.seat) FROM players p2
                 WHERE p2.room_code = rooms.code AND p2.status = 'in'
               )
           )`
      )
      .bind(code, keyHash, now),
    roomStateQuery(db, code, keyHash),
    playersDetailQuery(db, code),
  ]);

  return {
    started: (results[0].meta?.changes || 0) > 0,
    room: results[1].results[0] || null,
    players: results[2].results || [],
  };
}

// 1 read-only DB call normally; 2 DB calls only if the active turn's deadline just passed.
// Returns caller's own choice only when sealed by caller's current key; never anyone else's.
export async function getRoomState(db, { code, keyHash, now }) {
  const rQuery = roomStateQuery(db, code, keyHash);
  const pQuery = playersDetailQuery(db, code);

  const first = await db.batch([rQuery, pQuery]);
  const room = first[0].results[0] || null;
  if (!room || room.caller_seat === null) {
    return { room, players: [] };
  }

  if (room.status === "active" && room.turn_deadline !== null && now >= room.turn_deadline) {
    const roll = generateRoll();
    const expireStmts = buildLazyExpireForPlayer(db, code, keyHash, now, roll);
    const cleanup = buildCleanupPendingStatement(db, code);
    const second = await db.batch([...expireStmts, cleanup, rQuery, pQuery]);
    return {
      room: second[4].results[0] || null,
      players: second[5].results || [],
    };
  }

  return {
    room,
    players: first[1].results || [],
  };
}
