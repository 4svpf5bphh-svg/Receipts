// D1 queries for leaving a room and dropping another seat.

import { MISSED_STREAK_FOR_DROP } from "../constants.js";
import { generateRoll } from "../crypto.js";
import {
  buildCleanupPendingStatement,
  buildCloseIfAllAnsweredStatements,
  buildLazyExpireForPlayer,
  playersDetailQuery,
  roomStateQuery,
} from "./turns-sql.js";

const DROP_AUTH_SQL = `EXISTS (
  SELECT 1
  FROM players caller
  JOIN players target ON target.room_code = caller.room_code AND target.seat = ?3
  WHERE caller.room_code = ?1
    AND caller.key_hash = ?2
    AND caller.status = 'in'
    AND target.status = 'in'
    AND caller.seat != target.seat
    AND (
      caller.seat = (SELECT MIN(p.seat) FROM players p WHERE p.room_code = caller.room_code AND p.status = 'in')
      OR target.missed_streak >= ?4
    )
)`;

// 1 DB call (atomic batch): handles lobby leave (frees seat/nick; host blocked)
// and active leave (marks seat out, drops open choice, finishes if empty, or closes turn if all remaining answered).
export async function leaveRoom(db, { code, keyHash, now }) {
  const expireRoll = generateRoll();
  const closeRoll = generateRoll();

  const beforeCaller = db
    .prepare(
      `SELECT
         r.status AS room_status,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat,
         (SELECT p.status FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_status,
         (SELECT MIN(p.seat) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS host_seat
       FROM rooms r WHERE r.code = ?1`
    )
    .bind(code, keyHash);

  const expireStmts = buildLazyExpireForPlayer(db, code, keyHash, now, expireRoll);

  const deleteLobbySeat = db
    .prepare(
      `DELETE FROM players
       WHERE room_code = ?1
         AND key_hash = ?2
         AND EXISTS (SELECT 1 FROM rooms r WHERE r.code = ?1 AND r.status = 'lobby')
         AND seat != (SELECT MIN(p2.seat) FROM players p2 WHERE p2.room_code = ?1 AND p2.status = 'in')`
    )
    .bind(code, keyHash);

  const syncLobbyCount = db
    .prepare(
      `UPDATE rooms
       SET
         player_count = (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code),
         version = version + 1,
         last_activity_at = ?2
       WHERE code = ?1
         AND status = 'lobby'
         AND player_count != (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code)`
    )
    .bind(code, now);

  const bumpActiveVersion = db
    .prepare(
      `UPDATE rooms
       SET version = version + 1, last_activity_at = ?3
       WHERE code = ?1
         AND status = 'active'
         AND EXISTS (
           SELECT 1 FROM players p
           WHERE p.room_code = rooms.code AND p.key_hash = ?2 AND p.status = 'in'
         )`
    )
    .bind(code, keyHash, now);

  const markSeatOut = db
    .prepare(
      `UPDATE players
       SET status = 'out', missed_streak = 0
       WHERE room_code = ?1
         AND key_hash = ?2
         AND status = 'in'
         AND EXISTS (SELECT 1 FROM rooms r WHERE r.code = ?1 AND r.status = 'active')`
    )
    .bind(code, keyHash);

  const dropOpenChoice = db
    .prepare(
      `DELETE FROM pending_choices
       WHERE room_code = ?1
         AND turn = (SELECT turn FROM rooms WHERE code = ?1)
         AND seat = (
           SELECT p.seat FROM players p
           WHERE p.room_code = ?1 AND p.key_hash = ?2 AND p.status = 'out'
         )`
    )
    .bind(code, keyHash);

  const finishIfEmpty = db
    .prepare(
      `UPDATE rooms
       SET status = 'finished', turn_deadline = NULL, version = version + 1, last_activity_at = ?3
       WHERE code = ?1
         AND status = 'active'
         AND (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code AND p.status = 'in') = 0
         AND EXISTS (SELECT 1 FROM players p WHERE p.room_code = rooms.code AND p.key_hash = ?2)`
    )
    .bind(code, keyHash, now);

  const closeStmts = buildCloseIfAllAnsweredStatements(db, { code, now, roll: closeRoll });
  const cleanup = buildCleanupPendingStatement(db, code);

  const results = await db.batch([
    beforeCaller,
    ...expireStmts,
    deleteLobbySeat,
    syncLobbyCount,
    bumpActiveVersion,
    markSeatOut,
    dropOpenChoice,
    finishIfEmpty,
    ...closeStmts,
    cleanup,
    roomStateQuery(db, code, keyHash),
    playersDetailQuery(db, code),
  ]);

  return {
    before: results[0].results[0] || null,
    leftLobby: (results[4].meta?.changes || 0) > 0,
    leftActive: (results[7].meta?.changes || 0) > 0,
    closedTurn: (results[10].meta?.changes || 0) > 0,
    room: results[14].results[0] || null,
    players: results[15].results || [],
  };
}

// 1 DB call (atomic batch): host drops anyone else, or any active player drops a seat with >=2 missed turns.
export async function dropSeat(db, { code, keyHash, targetSeat, now }) {
  const expireRoll = generateRoll();
  const closeRoll = generateRoll();
  const expireStmts = buildLazyExpireForPlayer(db, code, keyHash, now, expireRoll);

  const preCheck = db
    .prepare(
      `SELECT
         r.status AS room_status,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat,
         (SELECT p.status FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_status,
         (SELECT MIN(p.seat) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS host_seat,
         (SELECT p.status FROM players p WHERE p.room_code = r.code AND p.seat = ?3) AS target_status,
         (SELECT p.missed_streak FROM players p WHERE p.room_code = r.code AND p.seat = ?3) AS target_missed_streak
       FROM rooms r WHERE r.code = ?1`
    )
    .bind(code, keyHash, targetSeat);

  const deleteLobbyTarget = db
    .prepare(
      `DELETE FROM players
       WHERE room_code = ?1
         AND seat = ?3
         AND EXISTS (SELECT 1 FROM rooms r WHERE r.code = ?1 AND r.status = 'lobby')
         AND ${DROP_AUTH_SQL}`
    )
    .bind(code, keyHash, targetSeat, MISSED_STREAK_FOR_DROP);

  const syncLobbyCount = db
    .prepare(
      `UPDATE rooms
       SET
         player_count = (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code),
         version = version + 1,
         last_activity_at = ?2
       WHERE code = ?1
         AND status = 'lobby'
         AND player_count != (SELECT COUNT(*) FROM players p WHERE p.room_code = rooms.code)`
    )
    .bind(code, now);

  const bumpActiveVersion = db
    .prepare(
      `UPDATE rooms
       SET version = version + 1, last_activity_at = ?5
       WHERE code = ?1
         AND status = 'active'
         AND ${DROP_AUTH_SQL}`
    )
    .bind(code, keyHash, targetSeat, MISSED_STREAK_FOR_DROP, now);

  const markTargetOut = db
    .prepare(
      `UPDATE players
       SET status = 'out', missed_streak = 0
       WHERE room_code = ?1
         AND seat = ?3
         AND EXISTS (SELECT 1 FROM rooms r WHERE r.code = ?1 AND r.status = 'active')
         AND ${DROP_AUTH_SQL}`
    )
    .bind(code, keyHash, targetSeat, MISSED_STREAK_FOR_DROP);

  const dropTargetChoice = db
    .prepare(
      `DELETE FROM pending_choices
       WHERE room_code = ?1
         AND turn = (SELECT turn FROM rooms WHERE code = ?1)
         AND seat = ?2
         AND EXISTS (SELECT 1 FROM players p WHERE p.room_code = ?1 AND p.seat = ?2 AND p.status = 'out')`
    )
    .bind(code, targetSeat);

  const closeStmts = buildCloseIfAllAnsweredStatements(db, { code, now, roll: closeRoll });
  const cleanup = buildCleanupPendingStatement(db, code);

  const results = await db.batch([
    ...expireStmts,
    preCheck,
    deleteLobbyTarget,
    syncLobbyCount,
    bumpActiveVersion,
    markTargetOut,
    dropTargetChoice,
    ...closeStmts,
    cleanup,
    roomStateQuery(db, code, keyHash),
    playersDetailQuery(db, code),
  ]);

  return {
    pre: results[3].results[0] || null,
    droppedLobby: (results[4].meta?.changes || 0) > 0,
    droppedActive: (results[7].meta?.changes || 0) > 0,
    closedTurn: (results[9].meta?.changes || 0) > 0,
    room: results[13].results[0] || null,
    players: results[14].results || [],
  };
}
