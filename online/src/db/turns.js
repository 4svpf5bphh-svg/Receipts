// D1 queries for submitting sealed choices and reading closed turns.

import { generateRoll } from "../crypto.js";
import {
  buildCleanupPendingStatement,
  buildCloseIfAllAnsweredStatements,
  buildLazyExpireForPlayer,
} from "./turns-sql.js";

// 1 DB call (atomic batch): lazy-expires overdue turn if needed, upserts caller's sealed choice
// with sealed_key_hash, closes turn with fresh roll if all active players answered, reads back.
export async function submitChoice(db, { code, keyHash, turn, choiceJson, now }) {
  const expireRoll = generateRoll();
  const closeRoll = generateRoll();

  const expireStmts = buildLazyExpireForPlayer(db, code, keyHash, now, expireRoll);

  const upsertChoice = db
    .prepare(
      `INSERT INTO pending_choices (room_code, turn, seat, choice_json, sealed_key_hash, updated_at)
       SELECT r.code, r.turn, p.seat, ?4, ?2, ?5
       FROM rooms r
       JOIN players p ON p.room_code = r.code AND p.key_hash = ?2
       WHERE r.code = ?1
         AND r.status = 'active'
         AND r.turn = ?3
         AND p.status = 'in'
         AND ?5 < r.turn_deadline
       ON CONFLICT(room_code, turn, seat)
       DO UPDATE SET
         choice_json = excluded.choice_json,
         sealed_key_hash = excluded.sealed_key_hash,
         updated_at = excluded.updated_at`
    )
    .bind(code, keyHash, turn, choiceJson, now);

  const bumpVersion = db
    .prepare(
      `UPDATE rooms
       SET version = version + 1, last_activity_at = ?4
       WHERE code = ?1
         AND status = 'active'
         AND turn = ?3
         AND ?4 < turn_deadline
         AND EXISTS (
           SELECT 1 FROM players p
           WHERE p.room_code = rooms.code AND p.key_hash = ?2 AND p.status = 'in'
         )`
    )
    .bind(code, keyHash, turn, now);

  const closeStmts = buildCloseIfAllAnsweredStatements(db, {
    code,
    now,
    roll: closeRoll,
    turn,
  });

  const cleanup = buildCleanupPendingStatement(db, code);

  const readBack = db
    .prepare(
      `SELECT
         r.code, r.status, r.turn, r.player_count, r.turn_opened_at, r.turn_deadline, r.version,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat,
         (SELECT p.status FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_status,
         (SELECT COUNT(*) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS active_player_count,
         (
           SELECT COUNT(*) FROM pending_choices pc
           JOIN players p ON p.room_code = pc.room_code AND p.seat = pc.seat
           WHERE pc.room_code = r.code AND pc.turn = r.turn AND p.status = 'in'
         ) AS answered_count,
         (SELECT EXISTS(SELECT 1 FROM closed_turns ct WHERE ct.room_code = r.code AND ct.turn = ?3)) AS requested_turn_closed
       FROM rooms r
       WHERE r.code = ?1`
    )
    .bind(code, keyHash, turn);

  const results = await db.batch([
    ...expireStmts,
    upsertChoice,
    bumpVersion,
    ...closeStmts,
    cleanup,
    readBack,
  ]);

  return {
    accepted: (results[3].meta?.changes || 0) > 0,
    closedByThisSubmit: (results[5].meta?.changes || 0) > 0,
    room: results[9].results[0] || null,
  };
}

// 1 read-only DB call normally; 2 DB calls only if the active turn's deadline just passed.
export async function getClosedTurns(db, { code, keyHash, after, limit, now }) {
  const roomQuery = db
    .prepare(
      `SELECT
         r.code, r.seed, r.status, r.turn, r.turn_deadline, r.version,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat
       FROM rooms r
       WHERE r.code = ?1`
    )
    .bind(code, keyHash);

  const turnsQuery = db
    .prepare(
      `SELECT turn, opened_at, closed_at, close_reason, roll, results_json
       FROM closed_turns
       WHERE room_code = ?1 AND turn > ?2
       ORDER BY turn ASC
       LIMIT ?3`
    )
    .bind(code, after, limit + 1);

  const first = await db.batch([roomQuery, turnsQuery]);
  const room = first[0].results[0] || null;
  if (!room || room.caller_seat === null) {
    return { room, rows: [] };
  }

  if (room.status === "active" && room.turn_deadline !== null && now >= room.turn_deadline) {
    const roll = generateRoll();
    const expireStmts = buildLazyExpireForPlayer(db, code, keyHash, now, roll);
    const cleanup = buildCleanupPendingStatement(db, code);
    const second = await db.batch([...expireStmts, cleanup, roomQuery, turnsQuery]);
    return {
      room: second[4].results[0] || null,
      rows: second[5].results || [],
    };
  }

  return {
    room,
    rows: first[1].results || [],
  };
}

// 1 read-only DB call normally; 2 DB calls only if requesting the active turn right after deadline.
export async function getClosedTurn(db, { code, keyHash, turn, now }) {
  const roomQuery = db
    .prepare(
      `SELECT
         r.code, r.seed, r.status, r.turn, r.turn_deadline, r.version,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat
       FROM rooms r
       WHERE r.code = ?1`
    )
    .bind(code, keyHash);

  const turnQuery = db
    .prepare(
      `SELECT turn, opened_at, closed_at, close_reason, roll, results_json
       FROM closed_turns
       WHERE room_code = ?1 AND turn = ?2`
    )
    .bind(code, turn);

  const first = await db.batch([roomQuery, turnQuery]);
  const room = first[0].results[0] || null;
  if (!room || room.caller_seat === null) {
    return { room, row: null };
  }

  const row = first[1].results[0] || null;
  if (row) {
    return { room, row };
  }

  if (
    room.status === "active" &&
    turn === room.turn &&
    room.turn_deadline !== null &&
    now >= room.turn_deadline
  ) {
    const roll = generateRoll();
    const expireStmts = buildLazyExpireForPlayer(db, code, keyHash, now, roll);
    const cleanup = buildCleanupPendingStatement(db, code);
    const second = await db.batch([...expireStmts, cleanup, roomQuery, turnQuery]);
    return {
      room: second[4].results[0] || null,
      row: second[5].results[0] || null,
    };
  }

  return { room, row: null };
}
