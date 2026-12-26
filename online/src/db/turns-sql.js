// Shared SQL statement builders for atomic turn closing, room reads, and cleanup.

import { MAX_TURNS } from "../constants.js";

const RESULTS_JSON_SQL = `(
  SELECT json_group_array(
    json_object(
      'seat', p.seat,
      'nickname', p.nickname,
      'status', CASE
        WHEN p.status = 'out' THEN 'out'
        WHEN pc.seat IS NOT NULL THEN 'answered'
        ELSE 'missed'
      END,
      'choice', json(CASE
        WHEN p.status = 'out' OR pc.seat IS NULL THEN 'null'
        ELSE pc.choice_json
      END),
      'submitted_at', CASE WHEN p.status = 'out' THEN NULL ELSE pc.updated_at END
    )
    ORDER BY p.seat ASC
  )
  FROM players p
  LEFT JOIN pending_choices pc
    ON pc.room_code = p.room_code
   AND pc.turn = r.turn
   AND pc.seat = p.seat
  WHERE p.room_code = r.code
)`;

export function buildLazyExpireStatements(db, { code, now, roll, authSql, authBind }) {
  const closeExpired = db
    .prepare(
      `INSERT OR IGNORE INTO closed_turns
         (room_code, turn, opened_at, closed_at, close_reason, roll, results_json)
       SELECT r.code, r.turn, r.turn_opened_at, r.turn_deadline, 'deadline', ?4, ${RESULTS_JSON_SQL}
       FROM rooms r
       WHERE r.code = ?1
         AND r.status = 'active'
         AND ?2 >= r.turn_deadline
         AND ${authSql}`
    )
    .bind(code, now, authBind, roll);

  const updateStreaks = db
    .prepare(
      `UPDATE players
       SET missed_streak = CASE
         WHEN EXISTS (
           SELECT 1 FROM pending_choices pc
           JOIN rooms r ON r.code = pc.room_code
           WHERE pc.room_code = players.room_code
             AND pc.turn = r.turn
             AND pc.seat = players.seat
         ) THEN 0
         ELSE missed_streak + 1
       END
       WHERE room_code = ?1
         AND status = 'in'
         AND EXISTS (
           SELECT 1 FROM rooms r
           JOIN closed_turns ct ON ct.room_code = r.code AND ct.turn = r.turn
           WHERE r.code = ?1
             AND r.status = 'active'
             AND ?2 >= r.turn_deadline
             AND ${authSql}
         )`
    )
    .bind(code, now, authBind);

  const advanceRoom = db
    .prepare(
      `UPDATE rooms
       SET
         turn = CASE WHEN turn >= ?4 THEN turn ELSE turn + 1 END,
         status = CASE WHEN turn >= ?4 THEN 'finished' ELSE 'active' END,
         turn_opened_at = CASE WHEN turn >= ?4 THEN turn_opened_at ELSE ?2 END,
         turn_deadline = CASE WHEN turn >= ?4 THEN NULL ELSE ?2 + turn_ttl_ms END,
         version = version + 1,
         last_activity_at = ?2
       WHERE code = ?1
         AND status = 'active'
         AND ?2 >= turn_deadline
         AND EXISTS (
           SELECT 1 FROM closed_turns ct
           WHERE ct.room_code = rooms.code AND ct.turn = rooms.turn
         )
         AND EXISTS (SELECT 1 FROM rooms r WHERE r.code = rooms.code AND ${authSql})`
    )
    .bind(code, now, authBind, MAX_TURNS);

  return [closeExpired, updateStreaks, advanceRoom];
}

export function buildLazyExpireForPlayer(db, code, keyHash, now, roll) {
  return buildLazyExpireStatements(db, {
    code,
    now,
    roll,
    authSql: `EXISTS (SELECT 1 FROM players auth WHERE auth.room_code = r.code AND auth.key_hash = ?3)`,
    authBind: keyHash,
  });
}

export function buildLazyExpireForRejoin(db, code, codeHash, now, roll) {
  return buildLazyExpireStatements(db, {
    code,
    now,
    roll,
    authSql: `EXISTS (
      SELECT 1 FROM rejoin_codes rc
      WHERE rc.room_code = r.code AND rc.code_hash = ?3
        AND rc.used_at IS NULL AND ?2 < rc.expires_at
    )`,
    authBind: codeHash,
  });
}

export function buildCloseIfAllAnsweredStatements(db, { code, now, roll, turn = null }) {
  const closeTurnCond = turn !== null ? "AND r.turn = ?4" : "";
  const closeArgs = turn !== null ? [code, now, roll, turn] : [code, now, roll];
  const resetTurnCond = turn !== null ? "AND r.turn = ?2" : "";
  const resetArgs = turn !== null ? [code, turn] : [code];
  const advTurnCond = turn !== null ? "AND turn = ?4" : "";
  const advArgs = turn !== null ? [code, now, MAX_TURNS, turn] : [code, now, MAX_TURNS];

  const closeTurn = db
    .prepare(
      `INSERT OR IGNORE INTO closed_turns
         (room_code, turn, opened_at, closed_at, close_reason, roll, results_json)
       SELECT r.code, r.turn, r.turn_opened_at, ?2, 'all_answered', ?3, ${RESULTS_JSON_SQL}
       FROM rooms r
       WHERE r.code = ?1
         AND r.status = 'active'
         ${closeTurnCond}
         AND (SELECT COUNT(*) FROM players p WHERE p.room_code = r.code AND p.status = 'in') > 0
         AND (
           SELECT COUNT(*) FROM pending_choices pc
           JOIN players p ON p.room_code = pc.room_code AND p.seat = pc.seat
           WHERE pc.room_code = r.code AND pc.turn = r.turn AND p.status = 'in'
         ) >= (SELECT COUNT(*) FROM players p WHERE p.room_code = r.code AND p.status = 'in')`
    )
    .bind(...closeArgs);

  const resetStreaks = db
    .prepare(
      `UPDATE players
       SET missed_streak = 0
       WHERE room_code = ?1
         AND status = 'in'
         AND EXISTS (
           SELECT 1 FROM rooms r
           JOIN closed_turns ct ON ct.room_code = r.code AND ct.turn = r.turn
           WHERE r.code = ?1 AND r.status = 'active' ${resetTurnCond}
         )`
    )
    .bind(...resetArgs);

  const advanceRoom = db
    .prepare(
      `UPDATE rooms
       SET
         turn = CASE WHEN turn >= ?3 THEN turn ELSE turn + 1 END,
         status = CASE WHEN turn >= ?3 THEN 'finished' ELSE 'active' END,
         turn_opened_at = CASE WHEN turn >= ?3 THEN turn_opened_at ELSE ?2 END,
         turn_deadline = CASE WHEN turn >= ?3 THEN NULL ELSE ?2 + turn_ttl_ms END,
         version = version + 1,
         last_activity_at = ?2
       WHERE code = ?1
         AND status = 'active'
         ${advTurnCond}
         AND EXISTS (
           SELECT 1 FROM closed_turns ct
           WHERE ct.room_code = rooms.code AND ct.turn = rooms.turn
         )`
    )
    .bind(...advArgs);

  return [closeTurn, resetStreaks, advanceRoom];
}

export function buildCleanupPendingStatement(db, code) {
  return db
    .prepare(
      `DELETE FROM pending_choices
       WHERE room_code = ?1
         AND EXISTS (
           SELECT 1 FROM closed_turns ct
           WHERE ct.room_code = pending_choices.room_code
             AND ct.turn = pending_choices.turn
         )`
    )
    .bind(code);
}

export function roomStateQuery(db, code, keyHash) {
  return db
    .prepare(
      `SELECT
         r.code, r.seed, r.status, r.max_players, r.player_count, r.turn,
         r.turn_ttl_ms, r.turn_opened_at, r.turn_deadline, r.version,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat,
         (SELECT MIN(p.seat) FROM players p WHERE p.room_code = r.code AND p.status = 'in') AS host_seat,
         (SELECT COALESCE(MAX(ct.turn), 0) FROM closed_turns ct WHERE ct.room_code = r.code) AS closed_turns_count,
         (
           SELECT pc.choice_json
           FROM players p
           JOIN pending_choices pc
             ON pc.room_code = r.code
            AND pc.turn = r.turn
            AND pc.seat = p.seat
            AND pc.sealed_key_hash = ?2
           WHERE p.room_code = r.code
             AND p.key_hash = ?2
             AND p.status = 'in'
             AND r.status = 'active'
         ) AS caller_choice_json,
         (
           SELECT pc.updated_at
           FROM players p
           JOIN pending_choices pc
             ON pc.room_code = r.code
            AND pc.turn = r.turn
            AND pc.seat = p.seat
            AND pc.sealed_key_hash = ?2
           WHERE p.room_code = r.code
             AND p.key_hash = ?2
             AND p.status = 'in'
             AND r.status = 'active'
         ) AS caller_choice_at
       FROM rooms r
       WHERE r.code = ?1`
    )
    .bind(code, keyHash);
}

export function playersDetailQuery(db, code) {
  return db
    .prepare(
      `SELECT
         p.seat,
         p.nickname,
         p.status,
         p.missed_streak,
         CASE WHEN pc.seat IS NOT NULL THEN 1 ELSE 0 END AS answered,
         rc.issued_by_seat AS rejoin_issued_by_seat,
         rc.created_at AS rejoin_created_at,
         rc.expires_at AS rejoin_expires_at,
         rc.used_at AS rejoin_used_at
       FROM players p
       JOIN rooms r ON r.code = p.room_code
       LEFT JOIN pending_choices pc
         ON pc.room_code = p.room_code AND pc.turn = r.turn AND pc.seat = p.seat
       LEFT JOIN rejoin_codes rc
         ON rc.room_code = p.room_code AND rc.seat = p.seat
       WHERE p.room_code = ?1
       ORDER BY p.seat ASC`
    )
    .bind(code);
}
