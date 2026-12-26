// HTTP handlers for submitting sealed choices and reading closed turns.

import { sha256Hex } from "../crypto.js";
import { getClosedTurn, getClosedTurns, submitChoice } from "../db/turns.js";
import { formatClosedTurn, turnsListEtag } from "../format.js";
import {
  corsHeaders,
  errorResponse,
  etagMatches,
  jsonResponse,
  readJsonBody,
} from "../http.js";
import {
  extractBearerKey,
  parseChoice,
  parseRoomCode,
  parseTurnNumber,
  parseTurnsQuery,
  rejectUnknownKeys,
} from "../validation.js";

export async function handleSubmitChoice(request, env, rawCode, rawTurn) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const turn = parseTurnNumber(rawTurn);
  if (!turn.ok) return errorResponse(turn.status, turn.error, turn.message, env);

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return errorResponse(parsedBody.status, parsedBody.error, parsedBody.message, env);
  }
  const keyCheck = rejectUnknownKeys(parsedBody.value, ["choice"]);
  if (!keyCheck.ok) {
    return errorResponse(keyCheck.status, keyCheck.error, keyCheck.message, env);
  }

  const choice = parseChoice(parsedBody.value.choice);
  if (!choice.ok) return errorResponse(choice.status, choice.error, choice.message, env);

  const keyHash = await sha256Hex(token.value);
  const now = Date.now();
  const { accepted, closedByThisSubmit, room } = await submitChoice(env.DB, {
    code: code.value,
    keyHash,
    turn: turn.value,
    choiceJson: choice.value,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }

  if (!accepted) {
    if (room.caller_status === "out") {
      return errorResponse(403, "seat_out", "This seat is out and cannot submit choices", env, {
        current_turn: room.turn,
      });
    }
    if (room.status === "lobby") {
      return errorResponse(409, "room_not_started", "Room has not started yet", env, {
        current_turn: room.turn,
      });
    }
    if (room.requested_turn_closed) {
      return errorResponse(409, "turn_closed", `Turn ${turn.value} is already closed`, env, {
        current_turn: room.turn,
        status: room.status,
      });
    }
    if (room.status === "finished") {
      return errorResponse(409, "room_finished", "Room is finished", env, {
        current_turn: room.turn,
      });
    }
    if (turn.value > room.turn) {
      return errorResponse(409, "turn_not_open", `Turn ${turn.value} is not open yet`, env, {
        current_turn: room.turn,
      });
    }
    return errorResponse(409, "turn_closed", `Turn ${turn.value} cannot accept choices`, env, {
      current_turn: room.turn,
    });
  }

  return jsonResponse(
    {
      code: room.code,
      turn: turn.value,
      seat: room.caller_seat,
      accepted: true,
      turn_closed: closedByThisSubmit,
      status: room.status,
      current_turn: room.turn,
      turn_deadline: room.turn_deadline,
      answered_count: room.answered_count,
      player_count: room.player_count,
      active_player_count: room.active_player_count,
    },
    200,
    env,
    {
      "Cache-Control": "no-store",
      ETag: `"r-v${room.version}-s${room.caller_seat}-c${closedByThisSubmit ? 0 : now}"`,
    }
  );
}

export async function handleGetClosedTurns(request, env, rawCode, searchParams) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  const query = parseTurnsQuery(searchParams);
  if (!query.ok) return errorResponse(query.status, query.error, query.message, env);

  const keyHash = await sha256Hex(token.value);
  const now = Date.now();
  const { room, rows } = await getClosedTurns(env.DB, {
    code: code.value,
    keyHash,
    after: query.value.after,
    limit: query.value.limit,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }

  const hasMore = rows.length > query.value.limit;
  const slice = hasMore ? rows.slice(0, query.value.limit) : rows;
  const turns = slice.map(formatClosedTurn);
  const nextAfter = turns.length > 0 ? turns[turns.length - 1].turn : query.value.after;

  const etag = turnsListEtag(room, query.value.after, query.value.limit);
  const headers = {
    "Cache-Control": "private, no-cache",
    Vary: "Authorization",
    ETag: etag,
  };

  if (etagMatches(request.headers.get("if-none-match"), etag)) {
    return new Response(null, {
      status: 304,
      headers: { ...corsHeaders(env), ...headers },
    });
  }

  return jsonResponse(
    {
      code: room.code,
      seed: room.seed,
      status: room.status,
      current_turn: room.turn,
      turn_deadline: room.turn_deadline,
      turns,
      has_more: hasMore,
      next_after: nextAfter,
    },
    200,
    env,
    headers
  );
}

export async function handleGetClosedTurn(request, env, rawCode, rawTurn) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const turn = parseTurnNumber(rawTurn);
  if (!turn.ok) return errorResponse(turn.status, turn.error, turn.message, env);

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  const keyHash = await sha256Hex(token.value);
  const now = Date.now();
  const { room, row } = await getClosedTurn(env.DB, {
    code: code.value,
    keyHash,
    turn: turn.value,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }

  if (!row) {
    if (room.status === "active" && turn.value === room.turn) {
      return errorResponse(
        403,
        "turn_sealed",
        "Turn is still open; choices are sealed until it closes",
        env,
        { turn: turn.value }
      );
    }
    return errorResponse(404, "turn_not_found", `Closed turn ${turn.value} not found`, env);
  }

  const etag = `"ct-${room.code}-${row.turn}"`;
  const headers = {
    "Cache-Control": "private, max-age=31536000, immutable",
    Vary: "Authorization",
    ETag: etag,
  };

  if (etagMatches(request.headers.get("if-none-match"), etag)) {
    return new Response(null, {
      status: 304,
      headers: { ...corsHeaders(env), ...headers },
    });
  }

  return jsonResponse(
    {
      code: room.code,
      seed: room.seed,
      ...formatClosedTurn(row),
    },
    200,
    env,
    headers
  );
}
