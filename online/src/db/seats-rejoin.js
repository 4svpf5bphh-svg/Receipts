// D1 queries for issuing and redeeming one-time seat rejoin codes.

import { REJOIN_CODE_TTL_MS } from "../constants.js";
import { generateRoll } from "../crypto.js";
import {
  buildCleanupPendingStatement,
  buildLazyExpireForRejoin,
} from "./turns-sql.js";

// 1 DB call (atomic batch): host requests code for any other seat, or any active player for host's seat.
export async function createRejoinCode(db, { code, keyHash, targetSeat, codeHash, now }) {
  const expiresAt = now + REJOIN_CODE_TTL_MS;
  const authCond = `EXISTS (
    SELECT 1
    FROM players caller
    JOIN players target ON target.room_code = caller.room_code AND target.seat = ?3
    WHERE caller.room_code = ?1
      AND caller.key_hash = ?2
      AND caller.status = 'in'
      AND caller.seat != target.seat
      AND (
        caller.seat = (SELECT MIN(p.seat) FROM players p WHERE p.room_code = caller.room_code AND p.status = 'in')
        OR target.seat = (SELECT MIN(p.seat) FROM players p WHERE p.room_code = caller.room_code AND p.status = 'in')
      )
  )`;

  const results = await db.batch([
    db
      .prepare(
        `INSERT INTO rejoin_codes
           (room_code, seat, code_hash, issued_by_seat, created_at, expires_at, used_at, used_key_hash)
         SELECT
           r.code,
           ?3,
           ?4,
           (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2),
           ?5,
           ?6,
           NULL,
           NULL
         FROM rooms r
         WHERE r.code = ?1
           AND r.status IN ('lobby', 'active')
           AND ${authCond}
         ON CONFLICT(room_code, seat)
         DO UPDATE SET
           code_hash = excluded.code_hash,
           issued_by_seat = excluded.issued_by_seat,
           created_at = excluded.created_at,
           expires_at = excluded.expires_at,
           used_at = NULL,
           used_key_hash = NULL`
      )
      .bind(code, keyHash, targetSeat, codeHash, now, expiresAt),
    db
      .prepare(
        `UPDATE rooms
         SET version = version + 1, last_activity_at = ?4
         WHERE code = ?1
           AND status IN ('lobby', 'active')
           AND ${authCond}`
      )
      .bind(code, keyHash, targetSeat, now),
    db
      .prepare(
        `SELECT
           r.code, r.status,
           (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat,
           (SELECT p.status FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_status,
           (SELECT MIN(p.seat) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS host_seat,
           (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.seat = ?3) AS target_seat
         FROM rooms r WHERE r.code = ?1`
      )
      .bind(code, keyHash, targetSeat),
  ]);

  return {
    issued: (results[0].meta?.changes || 0) > 0,
    expiresAt,
    info: results[2].results[0] || null,
  };
}

// 1 DB call (atomic batch): redeems rejoin code once, rotates seat key, restores out seat to in,
// and safely replays if the same code + same key is sent again.
export async function redeemRejoinCode(db, { code, codeHash, newKeyHash, now }) {
  const expireRoll = generateRoll();
  const expireStmts = buildLazyExpireForRejoin(db, code, codeHash, now, expireRoll);
  const cleanup = buildCleanupPendingStatement(db, code);

  const claimCode = db
    .prepare(
      `UPDATE rejoin_codes
       SET used_at = ?3, used_key_hash = ?4
       WHERE room_code = ?1
         AND code_hash = ?2
         AND used_at IS NULL
         AND ?3 < expires_at
         AND EXISTS (SELECT 1 FROM rooms r WHERE r.code = ?1 AND r.status IN ('lobby', 'active'))
         AND NOT EXISTS (
           SELECT 1 FROM players other
           WHERE other.room_code = ?1
             AND other.key_hash = ?4
             AND other.seat != rejoin_codes.seat
         )`
    )
    .bind(code, codeHash, now, newKeyHash);

  const rotatePlayerKey = db
    .prepare(
      `UPDATE players
       SET key_hash = ?4, status = 'in', missed_streak = 0
       WHERE room_code = ?1
         AND (key_hash != ?4 OR status != 'in')
         AND EXISTS (
           SELECT 1 FROM rejoin_codes rc
           WHERE rc.room_code = players.room_code
             AND rc.seat = players.seat
             AND rc.code_hash = ?2
             AND rc.used_at = ?3
             AND rc.used_key_hash = ?4
         )`
    )
    .bind(code, codeHash, now, newKeyHash);

  const bumpRoom = db
    .prepare(
      `UPDATE rooms
       SET version = version + 1, last_activity_at = ?3
       WHERE code = ?1
         AND EXISTS (
           SELECT 1 FROM rejoin_codes rc
           WHERE rc.room_code = rooms.code
             AND rc.code_hash = ?2
             AND rc.used_at = ?3
             AND rc.used_key_hash = ?4
         )`
    )
    .bind(code, codeHash, now, newKeyHash);

  const readState = db
    .prepare(
      `SELECT
         r.code, r.seed, r.status, r.max_players, r.player_count, r.turn,
         r.turn_ttl_ms, r.turn_opened_at, r.turn_deadline, r.version,
         (SELECT MIN(p.seat) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS host_seat,
         rc.seat AS rc_seat,
         rc.expires_at AS rc_expires_at,
         rc.used_at AS rc_used_at,
         rc.used_key_hash AS rc_used_key_hash,
         p.nickname AS seat_nickname,
         p.key_hash AS seat_key_hash,
         (
           SELECT EXISTS(
             SELECT 1 FROM players other
             WHERE other.room_code = r.code
               AND other.key_hash = ?3
               AND (rc.seat IS NULL OR other.seat != rc.seat)
           )
         ) AS key_conflict
       FROM rooms r
       LEFT JOIN rejoin_codes rc ON rc.room_code = r.code AND rc.code_hash = ?2
       LEFT JOIN players p ON p.room_code = r.code AND p.seat = rc.seat
       WHERE r.code = ?1`
    )
    .bind(code, codeHash, newKeyHash);

  const readPlayers = db
    .prepare(`SELECT seat, nickname, status FROM players WHERE room_code = ?1 ORDER BY seat ASC`)
    .bind(code);

  const results = await db.batch([
    ...expireStmts,
    cleanup,
    claimCode,
    rotatePlayerKey,
    bumpRoom,
    readState,
    readPlayers,
  ]);

  return {
    redeemed: (results[4].meta?.changes || 0) > 0,
    room: results[7].results[0] || null,
    players: results[8].results || [],
  };
}
