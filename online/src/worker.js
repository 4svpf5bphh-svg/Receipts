// Cloudflare Worker entry point for the asynchronous turn-based post-office service.
// Plain ES module JavaScript with zero external libraries.

import {
  CREATE_ROOM_CODE_RETRIES,
  MAX_PATH_LENGTH,
} from "./constants.js";
import {
  generateRoomCode,
  generateSeatKey,
  generateSeed,
  sha256Hex,
} from "./crypto.js";
import {
  createRoom,
  getClosedTurn,
  getClosedTurns,
  getRoomState,
  joinRoom,
  startRoom,
  submitChoice,
} from "./db.js";
import {
  extractBearerKey,
  parseChoice,
  parseMaxPlayers,
  parseNickname,
  parseRoomCode,
  parseTurnNumber,
  parseTurnTtlSeconds,
  parseTurnsQuery,
  readJsonBody,
  rejectUnknownKeys,
} from "./validation.js";

function corsHeaders(env) {
  const origin = (env && env.CORS_ORIGIN) || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, If-None-Match",
    "Access-Control-Expose-Headers": "ETag",
    "Access-Control-Max-Age": "86400",
  };
}

function jsonResponse(body, status, env, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...corsHeaders(env),
      ...extraHeaders,
    },
  });
}

function errorResponse(status, error, message, env, extra = {}) {
  return jsonResponse({ error, message, ...extra }, status, env, {
    "Cache-Control": "no-store",
  });
}

function etagMatches(ifNoneMatch, etag) {
  if (!ifNoneMatch) return false;
  const trimmed = ifNoneMatch.trim();
  if (trimmed === "*") return true;
  const candidates = trimmed.split(",");
  for (let i = 0; i < candidates.length; i += 1) {
    let token = candidates[i].trim();
    if (token.startsWith("W/")) {
      token = token.slice(2).trim();
    }
    if (token === etag) {
      return true;
    }
  }
  return false;
}

function closedTurnsCount(room) {
  if (room.status === "lobby") return 0;
  if (room.status === "active") return Math.max(0, room.turn - 1);
  return room.turn;
}

function formatClosedTurn(row) {
  return {
    turn: row.turn,
    opened_at: row.opened_at,
    closed_at: row.closed_at,
    close_reason: row.close_reason,
    choices: JSON.parse(row.results_json),
  };
}

function formatRoomState(room, players) {
  return {
    code: room.code,
    seed: room.seed,
    status: room.status,
    turn: room.turn,
    max_players: room.max_players,
    player_count: room.player_count,
    turn_ttl_seconds: Math.floor(room.turn_ttl_ms / 1000),
    turn_opened_at: room.turn_opened_at,
    turn_deadline: room.turn_deadline,
    closed_turns_count: closedTurnsCount(room),
    your_seat: room.caller_seat,
    players: players.map((p) => ({
      seat: p.seat,
      nickname: p.nickname,
      answered: Boolean(p.answered),
    })),
  };
}

function isUniqueCodeError(err) {
  const msg = String((err && err.message) || err || "");
  return msg.includes("UNIQUE") && msg.includes("rooms.code");
}

async function handleCreateRoom(request, env) {
  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return errorResponse(parsedBody.status, parsedBody.error, parsedBody.message, env);
  }
  const keyCheck = rejectUnknownKeys(parsedBody.value, [
    "nickname",
    "max_players",
    "turn_ttl_seconds",
  ]);
  if (!keyCheck.ok) {
    return errorResponse(keyCheck.status, keyCheck.error, keyCheck.message, env);
  }

  const nick = parseNickname(parsedBody.value.nickname);
  if (!nick.ok) return errorResponse(nick.status, nick.error, nick.message, env);

  const maxPlayers = parseMaxPlayers(parsedBody.value.max_players);
  if (!maxPlayers.ok) {
    return errorResponse(maxPlayers.status, maxPlayers.error, maxPlayers.message, env);
  }

  const ttl = parseTurnTtlSeconds(parsedBody.value.turn_ttl_seconds);
  if (!ttl.ok) return errorResponse(ttl.status, ttl.error, ttl.message, env);

  const seed = generateSeed();
  const seatKey = generateSeatKey();
  const keyHash = await sha256Hex(seatKey);
  const turnTtlMs = ttl.value * 1000;
  const now = Date.now();

  let code = null;
  for (let attempt = 0; attempt < CREATE_ROOM_CODE_RETRIES; attempt += 1) {
    const candidate = generateRoomCode();
    try {
      await createRoom(env.DB, {
        code: candidate,
        seed,
        maxPlayers: maxPlayers.value,
        turnTtlMs,
        nickname: nick.value.nickname,
        nicknameNorm: nick.value.nicknameNorm,
        keyHash,
        now,
      });
      code = candidate;
      break;
    } catch (err) {
      if (!isUniqueCodeError(err) || attempt === CREATE_ROOM_CODE_RETRIES - 1) {
        throw err;
      }
    }
  }

  return jsonResponse(
    {
      code,
      seed,
      status: "lobby",
      turn: 0,
      max_players: maxPlayers.value,
      player_count: 1,
      turn_ttl_seconds: ttl.value,
      turn_opened_at: null,
      turn_deadline: null,
      seat: 1,
      nickname: nick.value.nickname,
      key: seatKey,
      players: [{ seat: 1, nickname: nick.value.nickname }],
    },
    201,
    env,
    { "Cache-Control": "no-store" }
  );
}

async function handleJoinRoom(request, env, rawCode) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return errorResponse(parsedBody.status, parsedBody.error, parsedBody.message, env);
  }
  const keyCheck = rejectUnknownKeys(parsedBody.value, ["nickname"]);
  if (!keyCheck.ok) {
    return errorResponse(keyCheck.status, keyCheck.error, keyCheck.message, env);
  }

  const nick = parseNickname(parsedBody.value.nickname);
  if (!nick.ok) return errorResponse(nick.status, nick.error, nick.message, env);

  const seatKey = generateSeatKey();
  const keyHash = await sha256Hex(seatKey);
  const now = Date.now();

  const { room, players } = await joinRoom(env.DB, {
    code: code.value,
    nickname: nick.value.nickname,
    nicknameNorm: nick.value.nicknameNorm,
    keyHash,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.joined_seat === null) {
    if (room.status !== "lobby") {
      return errorResponse(409, "room_already_started", "Room has already started", env);
    }
    if (room.player_count >= room.max_players) {
      return errorResponse(409, "room_full", "Room is full", env);
    }
    if (room.nickname_exists) {
      return errorResponse(
        409,
        "nickname_taken",
        "Nickname is already in use in this room",
        env
      );
    }
    return errorResponse(409, "join_rejected", "Could not join room", env);
  }

  return jsonResponse(
    {
      code: room.code,
      seed: room.seed,
      status: room.status,
      turn: room.turn,
      max_players: room.max_players,
      player_count: room.player_count,
      turn_ttl_seconds: Math.floor(room.turn_ttl_ms / 1000),
      turn_opened_at: room.turn_opened_at,
      turn_deadline: room.turn_deadline,
      seat: room.joined_seat,
      nickname: nick.value.nickname,
      key: seatKey,
      players: players.map((p) => ({ seat: p.seat, nickname: p.nickname })),
    },
    201,
    env,
    { "Cache-Control": "no-store" }
  );
}

async function handleStartRoom(request, env, rawCode) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  // Start takes no payload; refuse unexpectedly large request bodies (including chunked).
  const declaredLen = request.headers.get("content-length");
  if (declaredLen !== null && Number(declaredLen) > 256) {
    return errorResponse(413, "payload_too_large", "Start request does not accept a body", env);
  }
  if (request.body) {
    const reader = request.body.getReader();
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 256) {
        await reader.cancel();
        return errorResponse(413, "payload_too_large", "Start request does not accept a body", env);
      }
    }
  }

  const keyHash = await sha256Hex(token.value);
  const now = Date.now();
  const { started, room, players } = await startRoom(env.DB, {
    code: code.value,
    keyHash,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }
  if (room.caller_seat !== 1) {
    return errorResponse(
      403,
      "host_only",
      "Only seat 1 (room creator) can start the room early",
      env
    );
  }
  if (!started) {
    if (room.status !== "lobby") {
      return errorResponse(409, "room_already_started", "Room has already started", env);
    }
    return errorResponse(
      409,
      "need_more_players",
      "At least 2 players must join before starting",
      env
    );
  }

  return jsonResponse(
    formatRoomState(
      room,
      players.map((p) => ({ ...p, answered: 0 }))
    ),
    200,
    env,
    {
      "Cache-Control": "no-store",
      ETag: `"r-v${room.version}-s${room.caller_seat}"`,
    }
  );
}

async function handleGetRoom(request, env, rawCode) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  const keyHash = await sha256Hex(token.value);
  const now = Date.now();
  const { room, players } = await getRoomState(env.DB, {
    code: code.value,
    keyHash,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }

  const etag = `"r-v${room.version}-s${room.caller_seat}"`;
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

  return jsonResponse(formatRoomState(room, players), 200, env, headers);
}

async function handleSubmitChoice(request, env, rawCode, rawTurn) {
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
      return errorResponse(409, "room_finished", "Room has reached its maximum turn limit", env, {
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
    },
    200,
    env,
    {
      "Cache-Control": "no-store",
      ETag: `"r-v${room.version}-s${room.caller_seat}"`,
    }
  );
}

async function handleGetClosedTurns(request, env, rawCode, searchParams) {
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

  const etag = `"t-${room.status}-${room.turn}-a${query.value.after}-l${query.value.limit}"`;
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

async function handleGetClosedTurn(request, env, rawCode, rawTurn) {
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

function methodNotAllowed(allow, env) {
  return jsonResponse(
    { error: "method_not_allowed", message: `Allowed methods: ${allow}` },
    405,
    env,
    { Allow: allow, "Cache-Control": "no-store" }
  );
}

export default {
  async fetch(request, env) {
    try {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders(env) });
      }

      const url = new URL(request.url);
      if (url.pathname.length > MAX_PATH_LENGTH) {
        return errorResponse(414, "uri_too_long", "Request path is too long", env);
      }

      // Normalize trailing slash (except root).
      const path =
        url.pathname.length > 1 && url.pathname.endsWith("/")
          ? url.pathname.slice(0, -1)
          : url.pathname;
      const segments = path === "/" ? [] : path.slice(1).split("/");

      // GET /health
      if (segments.length === 1 && segments[0] === "health") {
        if (request.method !== "GET") return methodNotAllowed("GET, OPTIONS", env);
        return jsonResponse({ ok: true }, 200, env, { "Cache-Control": "no-store" });
      }

      // POST /rooms
      if (segments.length === 1 && segments[0] === "rooms") {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleCreateRoom(request, env);
      }

      // /rooms/:code
      if (segments.length === 2 && segments[0] === "rooms") {
        if (request.method !== "GET") return methodNotAllowed("GET, OPTIONS", env);
        return await handleGetRoom(request, env, segments[1]);
      }

      // POST /rooms/:code/join
      if (segments.length === 3 && segments[0] === "rooms" && segments[2] === "join") {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleJoinRoom(request, env, segments[1]);
      }

      // POST /rooms/:code/start
      if (segments.length === 3 && segments[0] === "rooms" && segments[2] === "start") {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleStartRoom(request, env, segments[1]);
      }

      // GET /rooms/:code/turns
      if (segments.length === 3 && segments[0] === "rooms" && segments[2] === "turns") {
        if (request.method !== "GET") return methodNotAllowed("GET, OPTIONS", env);
        return await handleGetClosedTurns(request, env, segments[1], url.searchParams);
      }

      // GET /rooms/:code/turns/:turn
      if (segments.length === 4 && segments[0] === "rooms" && segments[2] === "turns") {
        if (request.method !== "GET") return methodNotAllowed("GET, OPTIONS", env);
        return await handleGetClosedTurn(request, env, segments[1], segments[3]);
      }

      // PUT /rooms/:code/turns/:turn/choice
      if (
        segments.length === 5 &&
        segments[0] === "rooms" &&
        segments[2] === "turns" &&
        segments[4] === "choice"
      ) {
        if (request.method !== "PUT") return methodNotAllowed("PUT, OPTIONS", env);
        return await handleSubmitChoice(request, env, segments[1], segments[3]);
      }

      return errorResponse(404, "not_found", "Unknown endpoint", env);
    } catch (err) {
      console.error("Unhandled worker error:", err);
      return errorResponse(500, "internal_error", "Internal server error", env);
    }
  },
};
