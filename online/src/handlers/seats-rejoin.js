// HTTP handlers for issuing and redeeming one-time seat rejoin codes.

import { generateRejoinCode, generateSeatKey, sha256Hex } from "../crypto.js";
import { createRejoinCode, redeemRejoinCode } from "../db/seats-rejoin.js";
import { formatSeatCredentialResponse } from "../format.js";
import { drainEmptyBody, errorResponse, jsonResponse, readJsonBody } from "../http.js";
import {
  extractBearerKey,
  parseOptionalClientKey,
  parseRejoinCode,
  parseRoomCode,
  parseSeatNumber,
  rejectUnknownKeys,
} from "../validation.js";

export async function handleCreateRejoinCode(request, env, rawCode, rawSeat) {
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
  const rejoinCode = generateRejoinCode();
  const codeHash = await sha256Hex(rejoinCode);
  const now = Date.now();

  const { issued, expiresAt, info } = await createRejoinCode(env.DB, {
    code: code.value,
    keyHash,
    targetSeat: targetSeat.value,
    codeHash,
    now,
  });

  if (!info) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (info.caller_seat === null) {
    return errorResponse(401, "invalid_key", "Seat key is not valid for this room", env);
  }
  if (info.caller_status !== "in") {
    return errorResponse(403, "seat_out", "An out seat cannot create rejoin codes", env);
  }
  if (info.caller_seat === targetSeat.value) {
    return errorResponse(
      400,
      "cannot_rejoin_self",
      "Cannot request a rejoin code for your own seat",
      env
    );
  }
  if (info.target_seat === null) {
    return errorResponse(404, "seat_not_found", `Seat ${targetSeat.value} does not exist`, env);
  }
  if (info.status === "finished") {
    return errorResponse(409, "room_finished", "Room is already finished", env);
  }
  if (!issued) {
    return errorResponse(
      403,
      "rejoin_code_not_allowed",
      "Only the host may create a code for any other seat, or another active player for the host",
      env
    );
  }

  return jsonResponse(
    {
      code: info.code,
      seat: targetSeat.value,
      issued_by_seat: info.caller_seat,
      rejoin_code: rejoinCode,
      created_at: now,
      expires_at: expiresAt,
    },
    201,
    env,
    { "Cache-Control": "no-store" }
  );
}

export async function handleRejoin(request, env, rawCode) {
  const code = parseRoomCode(rawCode);
  if (!code.ok) return errorResponse(code.status, code.error, code.message, env);

  const parsedBody = await readJsonBody(request);
  if (!parsedBody.ok) {
    return errorResponse(parsedBody.status, parsedBody.error, parsedBody.message, env);
  }
  const keyCheck = rejectUnknownKeys(parsedBody.value, ["rejoin_code", "key"]);
  if (!keyCheck.ok) {
    return errorResponse(keyCheck.status, keyCheck.error, keyCheck.message, env);
  }

  const rejoinCode = parseRejoinCode(parsedBody.value.rejoin_code);
  if (!rejoinCode.ok) {
    return errorResponse(rejoinCode.status, rejoinCode.error, rejoinCode.message, env);
  }

  const clientKey = parseOptionalClientKey(parsedBody.value.key);
  if (!clientKey.ok) {
    return errorResponse(clientKey.status, clientKey.error, clientKey.message, env);
  }

  const seatKey = clientKey.value || generateSeatKey();
  const [codeHash, newKeyHash] = await Promise.all([
    sha256Hex(rejoinCode.value),
    sha256Hex(seatKey),
  ]);
  const now = Date.now();

  const { redeemed, room, players } = await redeemRejoinCode(env.DB, {
    code: code.value,
    codeHash,
    newKeyHash,
    now,
  });

  if (!room) {
    return errorResponse(404, "room_not_found", "Room does not exist", env);
  }
  if (room.rc_seat === null) {
    return errorResponse(401, "invalid_rejoin_code", "Rejoin code is invalid", env);
  }

  const isIdempotentReplay =
    !redeemed &&
    room.rc_used_at !== null &&
    room.rc_used_key_hash === newKeyHash &&
    room.seat_key_hash === newKeyHash;

  if (redeemed || isIdempotentReplay) {
    return jsonResponse(
      formatSeatCredentialResponse(room, players, {
        seat: room.rc_seat,
        nickname: room.seat_nickname,
        key: seatKey,
      }),
      200,
      env,
      { "Cache-Control": "no-store" }
    );
  }

  if (room.rc_used_at !== null) {
    return errorResponse(409, "rejoin_code_used", "Rejoin code has already been used", env);
  }
  if (now >= room.rc_expires_at) {
    return errorResponse(410, "rejoin_code_expired", "Rejoin code has expired", env);
  }
  if (room.status === "finished") {
    return errorResponse(409, "room_finished", "Room is already finished", env);
  }
  if (room.key_conflict) {
    return errorResponse(
      409,
      "key_already_in_use",
      "Supplied key already belongs to another seat in this room",
      env
    );
  }
  return errorResponse(409, "rejoin_rejected", "Could not rejoin seat", env);
}
