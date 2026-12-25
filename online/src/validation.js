// Strict request parsing and input validation helpers.
// All validation runs in the Worker before any D1 call so bad input costs 0 DB calls.

import {
  BEARER_KEY_RE,
  DEFAULT_MAX_PLAYERS,
  DEFAULT_TURNS_LIMIT,
  DEFAULT_TURN_TTL_SECONDS,
  MAX_BODY_BYTES,
  MAX_CHOICE_BYTES,
  MAX_CHOICE_DEPTH,
  MAX_NICKNAME_BYTES,
  MAX_NICKNAME_CHARS,
  MAX_PLAYERS,
  MAX_TURNS,
  MAX_TURNS_LIMIT,
  MAX_TURN_TTL_SECONDS,
  MIN_PLAYERS,
  MIN_TURN_TTL_SECONDS,
  ROOM_CODE_RE,
} from "./constants.js";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

// Reject ASCII control characters (0x00..0x1F and 0x7F).
const CONTROL_CHAR_RE = /[\u0000-\u001F\u007F]/;
const POSITIVE_INT_RE = /^[1-9]\d{0,5}$/;
const NON_NEG_INT_RE = /^\d{1,6}$/;

export function fail(status, error, message) {
  return { ok: false, status, error, message };
}

export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export async function readJsonBody(request, maxBytes = MAX_BODY_BYTES) {
  const contentType = request.headers.get("content-type") || "";
  const mime = contentType.split(";")[0].trim().toLowerCase();
  if (mime !== "application/json") {
    return fail(415, "unsupported_media_type", "Content-Type must be application/json");
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const declared = Number(contentLengthHeader);
    if (!Number.isFinite(declared) || declared < 0) {
      return fail(400, "invalid_content_length", "Invalid Content-Length header");
    }
    if (declared > maxBytes) {
      return fail(413, "payload_too_large", `Request body exceeds ${maxBytes} bytes`);
    }
  }

  if (!request.body) {
    return fail(400, "invalid_json", "Request body is required");
  }

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return fail(413, "payload_too_large", `Request body exceeds ${maxBytes} bytes`);
      }
      chunks.push(value);
    }
  } catch {
    return fail(400, "invalid_body", "Failed to read request body");
  }

  if (total === 0) {
    return fail(400, "invalid_json", "Request body must not be empty");
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let text;
  try {
    text = decoder.decode(combined);
  } catch {
    return fail(400, "invalid_utf8", "Request body must be valid UTF-8");
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return fail(400, "invalid_json", "Request body must be valid JSON");
  }

  if (!isPlainObject(parsed)) {
    return fail(400, "invalid_body", "Request body must be a JSON object");
  }

  return { ok: true, value: parsed };
}

export function rejectUnknownKeys(obj, allowedKeys) {
  const allowed = new Set(allowedKeys);
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      return fail(400, "unknown_field", `Unexpected field: ${key}`);
    }
  }
  return { ok: true };
}

export function parseRoomCode(raw) {
  if (typeof raw !== "string") {
    return fail(400, "invalid_room_code", "Room code is required");
  }
  const normalized = raw.trim().toUpperCase();
  if (!ROOM_CODE_RE.test(normalized)) {
    return fail(400, "invalid_room_code", "Room code must be 6 valid code characters");
  }
  return { ok: true, value: normalized };
}

export function parseNickname(raw) {
  if (typeof raw !== "string") {
    return fail(400, "invalid_nickname", "nickname must be a string");
  }
  const trimmed = raw.trim();
  const charLen = [...trimmed].length;
  if (charLen < 1 || charLen > MAX_NICKNAME_CHARS) {
    return fail(
      400,
      "invalid_nickname",
      `nickname must be 1 to ${MAX_NICKNAME_CHARS} characters`
    );
  }
  if (CONTROL_CHAR_RE.test(trimmed)) {
    return fail(400, "invalid_nickname", "nickname must not contain control characters");
  }
  if (encoder.encode(trimmed).byteLength > MAX_NICKNAME_BYTES) {
    return fail(
      400,
      "invalid_nickname",
      `nickname must be at most ${MAX_NICKNAME_BYTES} UTF-8 bytes`
    );
  }
  return {
    ok: true,
    value: {
      nickname: trimmed,
      nicknameNorm: trimmed.toLowerCase(),
    },
  };
}

export function parseMaxPlayers(raw) {
  if (raw === undefined) {
    return { ok: true, value: DEFAULT_MAX_PLAYERS };
  }
  if (!Number.isInteger(raw) || raw < MIN_PLAYERS || raw > MAX_PLAYERS) {
    return fail(
      400,
      "invalid_max_players",
      `max_players must be an integer between ${MIN_PLAYERS} and ${MAX_PLAYERS}`
    );
  }
  return { ok: true, value: raw };
}

export function parseTurnTtlSeconds(raw) {
  if (raw === undefined) {
    return { ok: true, value: DEFAULT_TURN_TTL_SECONDS };
  }
  if (
    !Number.isInteger(raw) ||
    raw < MIN_TURN_TTL_SECONDS ||
    raw > MAX_TURN_TTL_SECONDS
  ) {
    return fail(
      400,
      "invalid_turn_ttl",
      `turn_ttl_seconds must be an integer between ${MIN_TURN_TTL_SECONDS} and ${MAX_TURN_TTL_SECONDS}`
    );
  }
  return { ok: true, value: raw };
}

export function parseTurnNumber(raw) {
  if (typeof raw !== "string" || !POSITIVE_INT_RE.test(raw)) {
    return fail(400, "invalid_turn", `turn must be an integer between 1 and ${MAX_TURNS}`);
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > MAX_TURNS) {
    return fail(400, "invalid_turn", `turn must be an integer between 1 and ${MAX_TURNS}`);
  }
  return { ok: true, value };
}

export function parseTurnsQuery(searchParams) {
  for (const key of searchParams.keys()) {
    if (key !== "after" && key !== "limit") {
      return fail(400, "invalid_query", `Unsupported query parameter: ${key}`);
    }
  }

  let after = 0;
  if (searchParams.has("after")) {
    const rawAfter = searchParams.get("after");
    if (!NON_NEG_INT_RE.test(rawAfter)) {
      return fail(400, "invalid_query", "after must be a non-negative integer");
    }
    after = Number(rawAfter);
    if (!Number.isInteger(after) || after < 0 || after > MAX_TURNS) {
      return fail(400, "invalid_query", `after must be between 0 and ${MAX_TURNS}`);
    }
  }

  let limit = DEFAULT_TURNS_LIMIT;
  if (searchParams.has("limit")) {
    const rawLimit = searchParams.get("limit");
    if (!POSITIVE_INT_RE.test(rawLimit)) {
      return fail(
        400,
        "invalid_query",
        `limit must be an integer between 1 and ${MAX_TURNS_LIMIT}`
      );
    }
    limit = Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_TURNS_LIMIT) {
      return fail(
        400,
        "invalid_query",
        `limit must be an integer between 1 and ${MAX_TURNS_LIMIT}`
      );
    }
  }

  return { ok: true, value: { after, limit } };
}

function exceedsMaxDepth(value, maxDepth) {
  // Iterative depth check avoids stack overflow on malicious inputs.
  const stack = [{ node: value, depth: 0 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (node !== null && typeof node === "object") {
      if (depth >= maxDepth) {
        return true;
      }
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
          stack.push({ node: node[i], depth: depth + 1 });
        }
      } else {
        for (const v of Object.values(node)) {
          stack.push({ node: v, depth: depth + 1 });
        }
      }
    }
  }
  return false;
}

export function parseChoice(raw) {
  if (raw === undefined || raw === null) {
    return fail(400, "invalid_choice", "choice is required and must not be null");
  }
  if (exceedsMaxDepth(raw, MAX_CHOICE_DEPTH)) {
    return fail(
      400,
      "choice_too_deep",
      `choice nesting depth must not exceed ${MAX_CHOICE_DEPTH}`
    );
  }
  const serialized = JSON.stringify(raw);
  if (typeof serialized !== "string") {
    return fail(400, "invalid_choice", "choice must be JSON-serializable");
  }
  if (encoder.encode(serialized).byteLength > MAX_CHOICE_BYTES) {
    return fail(
      413,
      "choice_too_large",
      `choice must be at most ${MAX_CHOICE_BYTES} UTF-8 bytes when serialized`
    );
  }
  return { ok: true, value: serialized };
}

export function extractBearerKey(request) {
  const header = request.headers.get("authorization");
  if (!header) {
    return fail(401, "missing_key", "Authorization: Bearer <key> header is required");
  }
  const parts = header.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer") {
    return fail(401, "invalid_key", "Authorization header must use Bearer scheme");
  }
  const token = parts[1];
  if (!BEARER_KEY_RE.test(token)) {
    return fail(401, "invalid_key", "Seat key format is invalid");
  }
  return { ok: true, value: token };
}
