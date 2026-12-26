// Strict input validation helpers run before any D1 call (0 DB calls on failure).

import {
  BEARER_KEY_RE,
  CLIENT_KEY_RE,
  DEFAULT_MAX_PLAYERS,
  DEFAULT_TURNS_LIMIT,
  DEFAULT_TURN_TTL_SECONDS,
  MAX_CHOICE_BYTES,
  MAX_CHOICE_DEPTH,
  MAX_NICKNAME_BYTES,
  MAX_NICKNAME_CHARS,
  MAX_PASSPHRASE_BYTES,
  MAX_PLAYERS,
  MAX_TURNS,
  MAX_TURNS_LIMIT,
  MAX_TURN_TTL_SECONDS,
  MIN_PLAYERS,
  MIN_TURN_TTL_SECONDS,
  REJOIN_CODE_RE,
  ROOM_CODE_RE,
} from "./constants.js";
import { fail } from "./http.js";

const encoder = new TextEncoder();

const POSITIVE_INT_RE = /^[1-9]\d{0,5}$/;
const NON_NEG_INT_RE = /^\d{1,6}$/;
const SEAT_INT_RE = /^[1-6]$/;

// Controls, format chars (bidi/zero-width/BOM/tags), separators, surrogates, private-use,
// unassigned, invisible fillers, and non-VS16 variation selectors.
const FORBIDDEN_NICK_CHAR_RE =
  /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Cs}\p{Co}\p{Cn}\u034F\u115F\u1160\u17B4\u17B5\u180E\u2800\u3164\uFE00-\uFE0E\uFFA0\u{E0100}-\u{E01EF}]/u;
const NON_ASCII_SPACE_RE = /^\p{Zs}$/u;
const EMOJI_JOIN_LEFT_RE = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F)$/u;
const EMOJI_JOIN_RIGHT_RE = /^\p{Extended_Pictographic}$/u;
const EMOJI_CHAR_RE = /^\p{Emoji}$/u;
const COMBINING_MARK_RE = /^\p{M}$/u;
const VISIBLE_CHAR_RE = /[\p{L}\p{N}\p{P}\p{S}]/u;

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

export function parseSeatNumber(raw) {
  if (typeof raw !== "string" || !SEAT_INT_RE.test(raw)) {
    return fail(
      400,
      "invalid_seat",
      `seat must be an integer between 1 and ${MAX_PLAYERS}`
    );
  }
  return { ok: true, value: Number(raw) };
}

export function parseNickname(raw) {
  if (typeof raw !== "string") {
    return fail(400, "invalid_nickname", "nickname must be a string");
  }
  // Trim only ordinary ASCII spaces so invisible/format/non-ASCII spaces are rejected.
  const trimmed = raw.replace(/^ +| +$/g, "");
  const cps = [...trimmed];
  if (cps.length < 1 || cps.length > MAX_NICKNAME_CHARS) {
    return fail(
      400,
      "invalid_nickname",
      `nickname must be 1 to ${MAX_NICKNAME_CHARS} characters`
    );
  }
  if (COMBINING_MARK_RE.test(cps[0]) || !VISIBLE_CHAR_RE.test(trimmed)) {
    return fail(400, "invalid_nickname", "nickname must contain visible characters");
  }
  for (let i = 0; i < cps.length; i += 1) {
    const ch = cps[i];
    if (ch === "\u200D") {
      // Allow ZWJ only when joining two emoji code points.
      const validJoin =
        i > 0 &&
        i + 1 < cps.length &&
        EMOJI_JOIN_LEFT_RE.test(cps[i - 1]) &&
        EMOJI_JOIN_RIGHT_RE.test(cps[i + 1]);
      if (!validJoin) {
        return fail(400, "invalid_nickname", "nickname contains an invisible joiner");
      }
      continue;
    }
    if (ch === "\uFE0F") {
      if (i === 0 || !EMOJI_CHAR_RE.test(cps[i - 1])) {
        return fail(400, "invalid_nickname", "nickname contains a stray variation selector");
      }
      continue;
    }
    if (FORBIDDEN_NICK_CHAR_RE.test(ch) || (NON_ASCII_SPACE_RE.test(ch) && ch !== " ")) {
      return fail(
        400,
        "invalid_nickname",
        "nickname must not contain control, invisible, or direction-changing characters"
      );
    }
  }
  const normalized = trimmed.normalize("NFC");
  if (encoder.encode(normalized).byteLength > MAX_NICKNAME_BYTES) {
    return fail(
      400,
      "invalid_nickname",
      `nickname must be at most ${MAX_NICKNAME_BYTES} UTF-8 bytes`
    );
  }
  return {
    ok: true,
    value: { nickname: normalized, nicknameNorm: normalized.toLowerCase() },
  };
}

export function parseMaxPlayers(raw) {
  if (raw === undefined) return { ok: true, value: DEFAULT_MAX_PLAYERS };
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
  if (raw === undefined) return { ok: true, value: DEFAULT_TURN_TTL_SECONDS };
  if (!Number.isInteger(raw) || raw < MIN_TURN_TTL_SECONDS || raw > MAX_TURN_TTL_SECONDS) {
    return fail(
      400,
      "invalid_turn_ttl",
      `turn_ttl_seconds must be an integer between ${MIN_TURN_TTL_SECONDS} and ${MAX_TURN_TTL_SECONDS}`
    );
  }
  return { ok: true, value: raw };
}

export function parsePassphrase(raw) {
  if (typeof raw !== "string" || raw.length === 0) {
    return fail(401, "missing_passphrase", "passphrase is required to create a room");
  }
  if (encoder.encode(raw).byteLength > MAX_PASSPHRASE_BYTES) {
    return fail(401, "invalid_passphrase", "Invalid room creation passphrase");
  }
  return { ok: true, value: raw };
}

export function parseOptionalClientKey(raw) {
  if (raw === undefined) return { ok: true, value: null };
  if (typeof raw !== "string" || !CLIENT_KEY_RE.test(raw)) {
    return fail(
      400,
      "invalid_key_format",
      "key must be 43 base64url characters (32 random bytes)"
    );
  }
  return { ok: true, value: raw };
}

export function parseRejoinCode(raw) {
  if (typeof raw !== "string" || !REJOIN_CODE_RE.test(raw)) {
    return fail(400, "invalid_rejoin_code", "rejoin_code format is invalid");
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
    if (!NON_NEG_INT_RE.test(rawAfter) || Number(rawAfter) > MAX_TURNS) {
      return fail(400, "invalid_query", `after must be an integer between 0 and ${MAX_TURNS}`);
    }
    after = Number(rawAfter);
  }
  let limit = DEFAULT_TURNS_LIMIT;
  if (searchParams.has("limit")) {
    const rawLimit = searchParams.get("limit");
    if (!POSITIVE_INT_RE.test(rawLimit) || Number(rawLimit) > MAX_TURNS_LIMIT) {
      return fail(
        400,
        "invalid_query",
        `limit must be an integer between 1 and ${MAX_TURNS_LIMIT}`
      );
    }
    limit = Number(rawLimit);
  }
  return { ok: true, value: { after, limit } };
}

function inspectChoiceTree(root, maxDepth) {
  const stack = [{ node: root, depth: 0 }];
  while (stack.length > 0) {
    const { node, depth } = stack.pop();
    if (typeof node === "number" && !Number.isFinite(node)) {
      return fail(400, "invalid_choice", "choice must not contain non-finite numbers");
    }
    if (node !== null && typeof node === "object") {
      if (depth >= maxDepth) {
        return fail(
          400,
          "choice_too_deep",
          `choice nesting depth must not exceed ${maxDepth}`
        );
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
  return { ok: true };
}

export function parseChoice(raw) {
  if (raw === undefined || raw === null) {
    return fail(400, "invalid_choice", "choice is required and must not be null");
  }
  const treeCheck = inspectChoiceTree(raw, MAX_CHOICE_DEPTH);
  if (!treeCheck.ok) return treeCheck;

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
