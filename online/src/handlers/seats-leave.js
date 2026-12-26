// HTTP handlers for leaving a room and dropping another seat.

import { sha256Hex } from "../crypto.js";
import { dropSeat, leaveRoom } from "../db/seats-leave.js";
import { formatPlayerDetail, formatRoomState, roomStateEtag } from "../format.js";
import { drainEmptyBody, errorResponse, jsonResponse } from "../http.js";
import { extractBearerKey, parseRoomCode, parseSeatNumber } from "../validation.js";

export async function handleLeaveRoom(request, env, rawCode) {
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
  const { before, leftLobby, leftActive, closedTurn, room, players } = await leaveRoom(env.DB, {
    code: code.value,
    keyHash,
    now,
  });

  if (!before) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (before.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }

  if (leftLobby) {
    return jsonResponse(
      {
        code: room.code,
        status: room.status,
        left_seat: before.caller_seat,
        host_seat: room.host_seat ?? null,
        player_count: room.player_count,
        players: players.map(formatPlayerDetail),
      },
      200,
      env,
      { "Cache-Control": "no-store" }
    );
  }

  if (leftActive) {
    return jsonResponse(
      {
        ...formatRoomState(room, players),
        left_seat: before.caller_seat,
        turn_closed: closedTurn,
      },
      200,
      env,
      {
        "Cache-Control": "no-store",
        ETag: roomStateEtag(room),
      }
    );
  }

  if (before.room_status === "lobby" && before.caller_seat === before.host_seat) {
    return errorResponse(
      409,
      "host_cannot_leave_lobby",
      "The room host cannot leave before the game starts",
      env
    );
  }
  if (room && room.status === "finished") {
    return errorResponse(409, "room_finished", "Room is already finished", env);
  }
  if (before.caller_status === "out") {
    return errorResponse(409, "seat_already_out", "This seat is already out", env);
  }
  return errorResponse(409, "leave_rejected", "Could not leave room", env);
}

export async function handleDropSeat(request, env, rawCode, rawSeat) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const targetSeat = parseSeatNumber(rawSeat);
  if (!targetSeat.ok) {
    return errorResponse(targetSeat.status, targetSeat.error, targetSeat.message, env);
  }

  const token = extractBearerKey(request);
  if (!token.ok) return errorResponse(token.status, token.error, token.message, env);

  const bodyCheck = await drainEmptyBody(request);
  if (!bodyCheck.ok) {
    return errorResponse(bodyCheck.status, bodyCheck.error, bodyCheck.message, env);
  }

  const keyHash = await sha256Hex(token.value);
  const now = Date.now();
  const { pre, droppedLobby, droppedActive, closedTurn, room, players } = await dropSeat(env.DB, {
    code: code.value,
    keyHash,
    targetSeat: targetSeat.value,
    now,
  });

  if (!pre) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (pre.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }
  if (pre.caller_status !== "in") {
    return errorResponse(403, "seat_out", "An out seat cannot drop other players", env);
  }
  if (pre.caller_seat === targetSeat.value) {
    return errorResponse(400, "cannot_drop_self", "Use /leave to leave your own seat", env);
  }
  if (pre.target_status === null) {
    return errorResponse(404, "seat_not_found", `Seat ${targetSeat.value} does not exist`, env);
  }
  if (pre.room_status === "finished") {
    return errorResponse(409, "room_finished", "Room is already finished", env);
  }
  if (pre.target_status === "out") {
    return errorResponse(409, "seat_already_out", `Seat ${targetSeat.value} is already out`, env);
  }
  if (!droppedLobby && !droppedActive) {
    return errorResponse(
      403,
      "drop_not_allowed",
      "Only the host can drop any seat, or any active player after 2 consecutive missed turns",
      env
    );
  }

  return jsonResponse(
    {
      ...formatRoomState(room, players),
      dropped_seat: targetSeat.value,
      turn_closed: closedTurn,
    },
    200,
    env,
    {
      "Cache-Control": "no-store",
      ETag: roomStateEtag(room),
    }
  );
}
