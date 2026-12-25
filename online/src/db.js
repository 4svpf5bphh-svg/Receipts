// D1 database operations using atomic db.batch() calls.
// Every write path executes inside a single SQLite transaction via db.batch()
// to keep round-trips minimal and eliminate concurrency races.

import { MAX_TURNS } from "./constants.js";

function buildLazyExpireStatements(db, code, keyHash, now) {
  // 1. Snapshot the expired turn into closed_turns, marking unanswered seats as missed.
  const closeExpired = db
    .prepare(
      `INSERT OR IGNORE INTO closed_turns (room_code, turn, opened_at, closed_at, close_reason, results_json)
       SELECT
         r.code,
         r.turn,
         r.turn_opened_at,
         r.turn_deadline,
         'deadline',
         (
           SELECT json_group_array(
             json_object(
               'seat', p.seat,
               'nickname', p.nickname,
               'status', CASE WHEN pc.seat IS NOT NULL THEN 'answered' ELSE 'missed' END,
               'choice', json(COALESCE(pc.choice_json, 'null')),
               'submitted_at', pc.updated_at
             )
             ORDER BY p.seat ASC
           )
           FROM players p
           LEFT JOIN pending_choices pc
             ON pc.room_code = p.room_code
            AND pc.turn = r.turn
            AND pc.seat = p.seat
           WHERE p.room_code = r.code
         )
       FROM rooms r
       WHERE r.code = ?1
         AND r.status = 'active'
         AND ?2 >= r.turn_deadline
         AND EXISTS (SELECT 1 FROM players auth WHERE auth.room_code = r.code AND auth.key_hash = ?3)`
    )
    .bind(code, now, keyHash);

  // 2. Advance room to the next turn (or finish at MAX_TURNS) only if closed_turns recorded it.
  const advanceRoom = db
    .prepare(
      `UPDATE rooms
       SET
         turn = CASE WHEN turn >= ?4 THEN turn ELSE turn + 1 END,
         status = CASE WHEN turn >= ?4 THEN 'finished' ELSE 'active' END,
         turn_opened_at = CASE WHEN turn >= ?4 THEN turn_opened_at ELSE ?2 END,
         turn_deadline = CASE WHEN turn >= ?4 THEN NULL ELSE ?2 + turn_ttl_ms END,
         version = version + 1
       WHERE code = ?1
         AND status = 'active'
         AND ?2 >= turn_deadline
         AND EXISTS (SELECT 1 FROM closed_turns ct WHERE ct.room_code = rooms.code AND ct.turn = rooms.turn)
         AND EXISTS (SELECT 1 FROM players auth WHERE auth.room_code = rooms.code AND auth.key_hash = ?3)`
    )
    .bind(code, now, keyHash, MAX_TURNS);

  // 3. Delete pending choices belonging to already-closed turns.
  const cleanupPending = db
    .prepare(
      `DELETE FROM pending_choices
       WHERE room_code = ?1
         AND EXISTS (
           SELECT 1 FROM closed_turns ct
           WHERE ct.room_code = pending_choices.room_code
             AND ct.turn = pending_choices.turn
         )
         AND EXISTS (SELECT 1 FROM players auth WHERE auth.room_code = pending_choices.room_code AND auth.key_hash = ?2)`
    )
    .bind(code, keyHash);

  return [closeExpired, advanceRoom, cleanupPending];
}

// 1 DB call (atomic batch of 2 inserts).
export async function createRoom(
  db,
  { code, seed, maxPlayers, turnTtlMs, nickname, nicknameNorm, keyHash, now }
) {
  await db.batch([
    db
      .prepare(
        `INSERT INTO rooms (
           code, seed, status, max_players, player_count, turn,
           turn_ttl_ms, turn_opened_at, turn_deadline, version, created_at
         ) VALUES (?1, ?2, 'lobby', ?3, 1, 0, ?4, NULL, NULL, 1, ?5)`
      )
      .bind(code, seed, maxPlayers, turnTtlMs, now),
    db
      .prepare(
        `INSERT INTO players (room_code, seat, nickname, nickname_norm, key_hash, joined_at)
         VALUES (?1, 1, ?2, ?3, ?4, ?5)`
      )
      .bind(code, nickname, nicknameNorm, keyHash, now),
  ]);
}

// 1 DB call (atomic batch of 4 statements).
export async function joinRoom(db, { code, nickname, nicknameNorm, keyHash, now }) {
  const results = await db.batch([
    db
      .prepare(
        `INSERT OR IGNORE INTO players (room_code, seat, nickname, nickname_norm, key_hash, joined_at)
         SELECT r.code, r.player_count + 1, ?2, ?3, ?4, ?5
         FROM rooms r
         WHERE r.code = ?1
           AND r.status = 'lobby'
           AND r.player_count < r.max_players`
      )
      .bind(code, nickname, nicknameNorm, keyHash, now),
    db
      .prepare(
        `UPDATE rooms
         SET
           player_count = player_count + 1,
           status = CASE WHEN player_count + 1 >= max_players THEN 'active' ELSE 'lobby' END,
           turn = CASE WHEN player_count + 1 >= max_players THEN 1 ELSE 0 END,
           turn_opened_at = CASE WHEN player_count + 1 >= max_players THEN ?3 ELSE NULL END,
           turn_deadline = CASE WHEN player_count + 1 >= max_players THEN ?3 + turn_ttl_ms ELSE NULL END,
           version = version + 1
         WHERE code = ?1
           AND status = 'lobby'
           AND player_count < max_players
           AND EXISTS (SELECT 1 FROM players p WHERE p.room_code = rooms.code AND p.key_hash = ?2)`
      )
      .bind(code, keyHash, now),
    db
      .prepare(
        `SELECT
           r.code, r.seed, r.status, r.max_players, r.player_count, r.turn,
           r.turn_ttl_ms, r.turn_opened_at, r.turn_deadline, r.version,
           (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS joined_seat,
           (SELECT EXISTS(SELECT 1 FROM players p WHERE p.room_code = r.code AND p.nickname_norm = ?3)) AS nickname_exists
         FROM rooms r
         WHERE r.code = ?1`
      )
      .bind(code, keyHash, nicknameNorm),
    db
      .prepare(`SELECT seat, nickname FROM players WHERE room_code = ?1 ORDER BY seat ASC`)
      .bind(code),
  ]);

  return {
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
           version = version + 1
         WHERE code = ?1
           AND status = 'lobby'
           AND player_count >= 2
           AND EXISTS (
             SELECT 1 FROM players p
             WHERE p.room_code = rooms.code AND p.seat = 1 AND p.key_hash = ?2
           )`
      )
      .bind(code, keyHash, now),
    db
      .prepare(
        `SELECT
           r.code, r.seed, r.status, r.max_players, r.player_count, r.turn,
           r.turn_ttl_ms, r.turn_opened_at, r.turn_deadline, r.version,
           (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat
         FROM rooms r
         WHERE r.code = ?1`
      )
      .bind(code, keyHash),
    db
      .prepare(`SELECT seat, nickname FROM players WHERE room_code = ?1 ORDER BY seat ASC`)
      .bind(code),
  ]);

  return {
    started: (results[0].meta?.changes || 0) > 0,
    room: results[1].results[0] || null,
    players: results[2].results || [],
  };
}

// 1 read-only DB call normally; 2 DB calls only if the active turn's deadline just passed.
// Never selects pending_choices.choice_json.
export async function getRoomState(db, { code, keyHash, now }) {
  const roomQuery = db
    .prepare(
      `SELECT
         r.code, r.seed, r.status, r.max_players, r.player_count, r.turn,
         r.turn_ttl_ms, r.turn_opened_at, r.turn_deadline, r.version,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat
       FROM rooms r
       WHERE r.code = ?1`
    )
    .bind(code, keyHash);

  const playersQuery = db
    .prepare(
      `SELECT
         p.seat,
         p.nickname,
         CASE WHEN pc.seat IS NOT NULL THEN 1 ELSE 0 END AS answered
       FROM players p
       JOIN rooms r ON r.code = p.room_code
       LEFT JOIN pending_choices pc
         ON pc.room_code = p.room_code AND pc.turn = r.turn AND pc.seat = p.seat
       WHERE p.room_code = ?1
       ORDER BY p.seat ASC`
    )
    .bind(code);

  const first = await db.batch([roomQuery, playersQuery]);
  const room = first[0].results[0] || null;
  if (!room || room.caller_seat === null) {
    return { room, players: [] };
  }

  if (room.status === "active" && room.turn_deadline !== null && now >= room.turn_deadline) {
    const expireStmts = buildLazyExpireStatements(db, code, keyHash, now);
    const second = await db.batch([...expireStmts, roomQuery, playersQuery]);
    return {
      room: second[3].results[0] || null,
      players: second[4].results || [],
    };
  }

  return {
    room,
    players: first[1].results || [],
  };
}

// 1 DB call (atomic batch of 8 statements): lazily closes expired turn if needed,
// upserts caller's sealed choice if open, closes turn if everyone answered, and reads state back.
export async function submitChoice(db, { code, keyHash, turn, choiceJson, now }) {
  const [closeExpired, advanceExpired, cleanupPending] = buildLazyExpireStatements(
    db,
    code,
    keyHash,
    now
  );

  const upsertChoice = db
    .prepare(
      `INSERT INTO pending_choices (room_code, turn, seat, choice_json, updated_at)
       SELECT r.code, r.turn, p.seat, ?4, ?5
       FROM rooms r
       JOIN players p ON p.room_code = r.code AND p.key_hash = ?2
       WHERE r.code = ?1
         AND r.status = 'active'
         AND r.turn = ?3
         AND ?5 < r.turn_deadline
       ON CONFLICT(room_code, turn, seat)
       DO UPDATE SET choice_json = excluded.choice_json, updated_at = excluded.updated_at`
    )
    .bind(code, keyHash, turn, choiceJson, now);

  const bumpVersionOnChoice = db
    .prepare(
      `UPDATE rooms
       SET version = version + 1
       WHERE code = ?1
         AND status = 'active'
         AND turn = ?3
         AND ?4 < turn_deadline
         AND EXISTS (SELECT 1 FROM players p WHERE p.room_code = rooms.code AND p.key_hash = ?2)`
    )
    .bind(code, keyHash, turn, now);

  const closeIfAllAnswered = db
    .prepare(
      `INSERT OR IGNORE INTO closed_turns (room_code, turn, opened_at, closed_at, close_reason, results_json)
       SELECT
         r.code,
         r.turn,
         r.turn_opened_at,
         ?4,
         'all_answered',
         (
           SELECT json_group_array(
             json_object(
               'seat', p.seat,
               'nickname', p.nickname,
               'status', 'answered',
               'choice', json(pc.choice_json),
               'submitted_at', pc.updated_at
             )
             ORDER BY p.seat ASC
           )
           FROM players p
           JOIN pending_choices pc
             ON pc.room_code = p.room_code
            AND pc.turn = r.turn
            AND pc.seat = p.seat
           WHERE p.room_code = r.code
         )
       FROM rooms r
       WHERE r.code = ?1
         AND r.status = 'active'
         AND r.turn = ?2
         AND (
           SELECT COUNT(*) FROM pending_choices pc
           WHERE pc.room_code = r.code AND pc.turn = r.turn
         ) >= r.player_count
         AND EXISTS (SELECT 1 FROM players auth WHERE auth.room_code = r.code AND auth.key_hash = ?3)`
    )
    .bind(code, turn, keyHash, now);

  const advanceIfAllAnswered = db
    .prepare(
      `UPDATE rooms
       SET
         turn = CASE WHEN turn >= ?5 THEN turn ELSE turn + 1 END,
         status = CASE WHEN turn >= ?5 THEN 'finished' ELSE 'active' END,
         turn_opened_at = CASE WHEN turn >= ?5 THEN turn_opened_at ELSE ?4 END,
         turn_deadline = CASE WHEN turn >= ?5 THEN NULL ELSE ?4 + turn_ttl_ms END,
         version = version + 1
       WHERE code = ?1
         AND status = 'active'
         AND turn = ?2
         AND EXISTS (SELECT 1 FROM closed_turns ct WHERE ct.room_code = rooms.code AND ct.turn = rooms.turn)
         AND EXISTS (SELECT 1 FROM players auth WHERE auth.room_code = rooms.code AND auth.key_hash = ?3)`
    )
    .bind(code, turn, keyHash, now, MAX_TURNS);

  const readBack = db
    .prepare(
      `SELECT
         r.code, r.status, r.turn, r.player_count, r.turn_opened_at, r.turn_deadline, r.version,
         (SELECT p.seat FROM players p WHERE p.room_code = r.code AND p.key_hash = ?2) AS caller_seat,
         (SELECT COUNT(*) FROM pending_choices pc WHERE pc.room_code = r.code AND pc.turn = r.turn) AS answered_count,
         (SELECT EXISTS(SELECT 1 FROM closed_turns ct WHERE ct.room_code = r.code AND ct.turn = ?3)) AS requested_turn_closed
       FROM rooms r
       WHERE r.code = ?1`
    )
    .bind(code, keyHash, turn);

  const results = await db.batch([
    closeExpired,
    advanceExpired,
    upsertChoice,
    bumpVersionOnChoice,
    closeIfAllAnswered,
    advanceIfAllAnswered,
    cleanupPending,
    readBack,
  ]);

  return {
    accepted: (results[2].meta?.changes || 0) > 0,
    closedByThisSubmit: (results[4].meta?.changes || 0) > 0,
    room: results[7].results[0] || null,
  };
}

// 1 read-only DB call normally; 2 DB calls only if the active turn's deadline just passed.
// Never queries pending_choices.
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
      `SELECT turn, opened_at, closed_at, close_reason, results_json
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
    const expireStmts = buildLazyExpireStatements(db, code, keyHash, now);
    const second = await db.batch([...expireStmts, roomQuery, turnsQuery]);
    return {
      room: second[3].results[0] || null,
      rows: second[4].results || [],
    };
  }

  return {
    room,
    rows: first[1].results || [],
  };
}

// 1 read-only DB call normally; 2 DB calls only if requesting the active turn right after its deadline passed.
// Never exposes pending_choices.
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
      `SELECT turn, opened_at, closed_at, close_reason, results_json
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
    const expireStmts = buildLazyExpireStatements(db, code, keyHash, now);
    const second = await db.batch([...expireStmts, roomQuery, turnQuery]);
    return {
      room: second[3].results[0] || null,
      row: second[4].results[0] || null,
    };
  }

  return { room, row: null };
}
