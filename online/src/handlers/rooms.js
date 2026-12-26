// HTTP handlers for room creation, joining, starting, and room status.

import { CREATE_ROOM_CODE_RETRIES } from "../constants.js";
import {
  generateRoomCode,
  generateSeatKey,
  generateSeed,
  sha256Hex,
  timingSafeStringEqual,
} from "../crypto.js";
import { createRoom, getRoomState, joinRoom, startRoom } from "../db/rooms.js";
import {
  formatRoomState,
  formatSeatCredentialResponse,
  roomStateEtag,
} from "../format.js";
import {
  corsHeaders,
  drainEmptyBody,
  errorResponse,
  etagMatches,
  jsonResponse,
  readJsonBody,
} from "../http.js";
import {
  extractBearerKey,
  parseMaxPlayers,
  parseNickname,
  parseOptionalClientKey,
  parsePassphrase,
  parseRoomCode,
  parseTurnTtlSeconds,
  rejectUnknownKeys,
} from "../validation.js";

function isUniqueCodeError(err) {
  const msg = String((err && err.message) || err || "");
  return msg.includes("UNIQUE") && msg.includes("rooms.code");
}

export async function handleCreateRoom(request, env) {
  const configuredPassphrase = env && env.CREATE_PASSPHRASE;
  if (typeof configuredPassphrase !== "string" || configuredPassphrase.length === 0) {
    return errorResponse(
      503,
      "room_creation_disabled",
      "Room creation is disabled because CREATE_PASSPHRASE is not configured",
      env
    );
  }

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return errorResponse(parsedBody.status, parsedBody.error, parsedBody.message, env);
  }
  const keyCheck = rejectUnknownKeys(parsedBody.value, [
    "nickname",
    "passphrase",
    "max_players",
    "turn_ttl_seconds",
  ]);
  if (!keyCheck.ok) {
    return errorResponse(keyCheck.status, keyCheck.error, keyCheck.message, env);
  }

  const pass = parsePassphrase(parsedBody.value.passphrase);
  if (!pass.ok) return errorResponse(pass.status, pass.error, pass.message, env);
  const passOk = await timingSafeStringEqual(pass.value, configuredPassphrase);
  if (!passOk) {
    return errorResponse(401, "invalid_passphrase", "Invalid room creation passphrase", env);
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
      const outcome = await createRoom(env.DB, {
        code: candidate,
        seed,
        maxPlayers: maxPlayers.value,
        turnTtlMs,
        nickname: nick.value.nickname,
        nicknameNorm: nick.value.nicknameNorm,
        keyHash,
        now,
      });
      if (!outcome.created) {
        return errorResponse(
          503,
          "room_limit_reached",
          "Maximum number of active rooms reached",
          env
        );
      }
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
      host_seat: 1,
      max_players: maxPlayers.value,
      player_count: 1,
      turn_ttl_seconds: ttl.value,
      turn_opened_at: null,
      turn_deadline: null,
      seat: 1,
      nickname: nick.value.nickname,
      key: seatKey,
      players: [{ seat: 1, nickname: nick.value.nickname, status: "in" }],
    },
    201,
    env,
    { "Cache-Control": "no-store" }
  );
}

export async function handleJoinRoom(request, env, rawCode) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return errorResponse(parsedBody.status, parsedBody.error, parsedBody.message, env);
  }
  const keyCheck = rejectUnknownKeys(parsedBody.value, ["nickname", "key"]);
  if (!keyCheck.ok) {
    return errorResponse(keyCheck.status, keyCheck.error, keyCheck.message, env);
  }

  const nick = parseNickname(parsedBody.value.nickname);
  if (!nick.ok) return errorResponse(nick.status, nick.error, nick.message, env);

  const clientKey = parseOptionalClientKey(parsedBody.value.key);
  if (!clientKey.ok) {
    return errorResponse(clientKey.status, clientKey.error, clientKey.message, env);
  }

  const seatKey = clientKey.value || generateSeatKey();
  const keyHash = await sha256Hex(seatKey);
  const now = Date.now();

  const { inserted, room, players } = await joinRoom(env.DB, {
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
    formatSeatCredentialResponse(room, players, {
      seat: room.joined_seat,
      nickname: room.joined_nickname || nick.value.nickname,
      key: seatKey,
    }),
    inserted ? 201 : 200,
    env,
    { "Cache-Control": "no-store" }
  );
}

export async function handleStartRoom(request, env, rawCode) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  const bodyCheck = await drainEmptyBody(request);
  if (!bodyCheck.ok) {
    return errorResponse(bodyCheck.status, bodyCheck.error, bodyCheck.message, env);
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
  if (room.caller_seat !== room.host_seat) {
    return errorResponse(403, "host_only", "Only the room host can start the room early", env);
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

  return jsonResponse(formatRoomState(room, players), 200, env, {
    "Cache-Control": "no-store",
    ETag: roomStateEtag(room),
  });
}

export async function handleGetRoom(request, env, rawCode) {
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

  const etag = roomStateEtag(room);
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
