// Response payload formatters and ETag builders.

export function closedTurnsCount(room) {
  if (room.status === "lobby") return 0;
  if (room.status === "active") return Math.max(0, room.turn - 1);
  return room.turn;
}

export function formatClosedTurn(row) {
  return {
    turn: row.turn,
    opened_at: row.opened_at,
    closed_at: row.closed_at,
    close_reason: row.close_reason,
    roll: row.roll,
    choices: JSON.parse(row.results_json),
  };
}

export function formatPlayerSummary(p) {
  return {
    seat: p.seat,
    nickname: p.nickname,
    status: p.status || "in",
  };
}

export function formatPlayerDetail(p) {
  const rejoin =
    p.rejoin_issued_by_seat !== null && p.rejoin_issued_by_seat !== undefined
      ? {
          issued_by_seat: p.rejoin_issued_by_seat,
          created_at: p.rejoin_created_at,
          expires_at: p.rejoin_expires_at,
          used_at: p.rejoin_used_at,
        }
      : null;

  return {
    seat: p.seat,
    nickname: p.nickname,
    status: p.status,
    answered: Boolean(p.answered),
    missed_streak: p.missed_streak,
    rejoin,
  };
}

export function formatRoomState(room, players) {
  const hasOwnChoice =
    room.caller_choice_json !== null && room.caller_choice_json !== undefined;
  return {
    code: room.code,
    seed: room.seed,
    status: room.status,
    turn: room.turn,
    host_seat: room.host_seat ?? null,
    max_players: room.max_players,
    player_count: room.player_count,
    active_player_count: players.filter((p) => p.status === "in").length,
    turn_ttl_seconds: Math.floor(room.turn_ttl_ms / 1000),
    turn_opened_at: room.turn_opened_at,
    turn_deadline: room.turn_deadline,
    closed_turns_count:
      room.closed_turns_count !== undefined && room.closed_turns_count !== null
        ? room.closed_turns_count
        : closedTurnsCount(room),
    your_seat: room.caller_seat,
    your_choice: hasOwnChoice ? JSON.parse(room.caller_choice_json) : null,
    your_choice_at: hasOwnChoice ? room.caller_choice_at : null,
    players: players.map(formatPlayerDetail),
  };
}

export function formatSeatCredentialResponse(room, players, { seat, nickname, key }) {
  return {
    code: room.code,
    seed: room.seed,
    status: room.status,
    turn: room.turn,
    host_seat: room.host_seat ?? null,
    max_players: room.max_players,
    player_count: room.player_count,
    turn_ttl_seconds: Math.floor(room.turn_ttl_ms / 1000),
    turn_opened_at: room.turn_opened_at,
    turn_deadline: room.turn_deadline,
    seat,
    nickname,
    key,
    players: players.map(formatPlayerSummary),
  };
}

export function roomStateEtag(room) {
  const choiceStamp =
    room.caller_choice_json !== null && room.caller_choice_json !== undefined
      ? room.caller_choice_at
      : 0;
  return `"r-v${room.version}-s${room.caller_seat}-c${choiceStamp}"`;
}

export function turnsListEtag(room, after, limit) {
  return `"t-${room.status}-${room.turn}-a${after}-l${limit}"`;
}
