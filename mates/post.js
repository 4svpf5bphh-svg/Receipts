// Local post office matching the online/ protocol limits and payload shapes.
import { hexRoll, SHEET_MAX_BYTES, SHEET_MAX_DEPTH, SHOW_COUNT, tourLength } from './table.js';

const encoder = new TextEncoder();

export function checkSheetPayload(sheet) {
  if (sheet === null) return;
  if (typeof sheet !== 'object') throw new Error('Sheet must be an object or null');
  const seen = new Set();
  function walk(v, depth) {
    if (depth > SHEET_MAX_DEPTH) throw new Error('Sheet exceeds max depth');
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('Non-finite number in sheet');
    if (v === undefined || typeof v === 'function' || typeof v === 'symbol') throw new Error('Invalid value in sheet');
    if (v && typeof v === 'object') {
      if (seen.has(v)) throw new Error('Circular sheet');
      seen.add(v);
      for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x, depth + 1);
      seen.delete(v);
    }
  }
  walk(sheet, 0);
  const raw = JSON.stringify(sheet);
  if (encoder.encode(raw).length > SHEET_MAX_BYTES) throw new Error('Sheet exceeds 4096 bytes');
}

export function createPost({ code = 'LOCAL1', seed, players, saved, length = SHOW_COUNT }) {
  if (saved) return structuredClone(saved);
  if (!/^[0-9a-f]{16}$/.test(seed)) throw new Error('Seed must be 16 hex characters');
  if (!players || players.length < 2 || players.length > 4) throw new Error('Need 2 to 4 players');
  const room = {
    code,
    seed,
    status: 'active',
    ...(length !== SHOW_COUNT ? { length } : {}),
    turn: 1,
    max_players: players.length,
    players: players.map((p, i) => ({
      seat: i + 1,
      id: p.id || `p${i + 1}`,
      nickname: p.name,
      status: 'in',
      missed_streak: 0
    })),
    pending: {},
    closed: []
  };
  return room;
}

function finalizeTurn(room, closeReason, drawRoll) {
  const turn = room.turn;
  const choices = room.players.map(p => {
    const has = Object.prototype.hasOwnProperty.call(room.pending, p.seat);
    const choice = has ? room.pending[p.seat] : null;
    const status = p.status === 'out' ? 'out' : has ? 'answered' : 'missed';
    if (status === 'answered') p.missed_streak = 0;
    else if (status === 'missed') p.missed_streak++;
    return { seat: p.seat, id: p.id, nickname: p.nickname, status, choice };
  });
  const roll = drawRoll ? drawRoll() : hexRoll(room.seed, 'turn', turn, closeReason, JSON.stringify(choices.map(c => [c.seat, c.status])));
  const closedTurn = { turn, close_reason: closeReason, roll, choices };
  room.closed.push(closedTurn);
  room.pending = {};
  if (turn >= 2 * tourLength(room)) {
    room.status = 'finished';
  } else {
    room.turn = turn + 1;
  }
  return closedTurn;
}

export function postOffice(room, drawRoll) {
  return {
    snapshot: () => structuredClone(room),
    state(viewerSeat) {
      const active = room.players.filter(p => p.status === 'in');
      return {
        code: room.code,
        seed: room.seed,
        status: room.status,
        turn: room.turn,
        player_count: room.players.length,
        active_player_count: active.length,
        closed_turns_count: room.closed.length,
        your_seat: viewerSeat || null,
        your_choice: viewerSeat && Object.prototype.hasOwnProperty.call(room.pending, viewerSeat)
          ? structuredClone(room.pending[viewerSeat]) : null,
        players: room.players.map(p => ({
          seat: p.seat,
          id: p.id,
          nickname: p.nickname,
          status: p.status,
          answered: Object.prototype.hasOwnProperty.call(room.pending, p.seat),
          missed_streak: p.missed_streak
        }))
      };
    },
    send(turn, seat, sheet) {
      if (room.status === 'finished') throw new Error('room_finished');
      if (turn !== room.turn) throw new Error(turn < room.turn ? 'turn_closed' : 'turn_not_open');
      const player = room.players.find(p => p.seat === seat || p.id === seat);
      if (!player) throw new Error('seat_not_found');
      if (player.status !== 'in') throw new Error('seat_out');
      if (sheet === null) throw new Error('invalid_choice');
      checkSheetPayload(sheet);
      room.pending[player.seat] = JSON.parse(JSON.stringify(sheet));
      const active = room.players.filter(p => p.status === 'in');
      const allIn = active.every(p => Object.prototype.hasOwnProperty.call(room.pending, p.seat));
      let closedTurn = null;
      if (allIn) closedTurn = finalizeTurn(room, 'all_answered', drawRoll);
      return {
        code: room.code,
        turn,
        seat: player.seat,
        accepted: true,
        turn_closed: !!closedTurn,
        status: room.status,
        current_turn: room.turn,
        answered_count: Object.keys(room.pending).length,
        player_count: room.players.length,
        active_player_count: active.length,
        closed_turn: closedTurn ? structuredClone(closedTurn) : null
      };
    },
    closeMissed(turn = room.turn) {
      if (room.status === 'finished') throw new Error('room_finished');
      if (turn !== room.turn) throw new Error('turn_not_open');
      return structuredClone(finalizeTurn(room, 'deadline', drawRoll));
    },
    closed(after = 0, limit = 50) {
      const slice = room.closed.filter(t => t.turn > after).slice(0, limit);
      const next = slice.length ? slice[slice.length - 1].turn : after;
      return {
        code: room.code,
        seed: room.seed,
        status: room.status,
        current_turn: room.turn,
        turns: structuredClone(slice),
        has_more: room.closed.some(t => t.turn > next),
        next_after: next
      };
    }
  };
}

export function sheetsFromClosed(closedTurn) {
  return Object.fromEntries(closedTurn.choices.map(c => [c.id, c.choice]));
}
