// Shared protocol constants and size/rate limits.

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const DEFAULT_MAX_PLAYERS = 6;

export const MIN_TURN_TTL_SECONDS = 1;
export const MAX_TURN_TTL_SECONDS = 2592000; // 30 days
export const DEFAULT_TURN_TTL_SECONDS = 86400; // 24 hours

export const MAX_TURNS = 1000;
export const MAX_ROOMS = 200;
export const STALE_ROOM_MS = 60 * 24 * 60 * 60 * 1000; // 60 days
export const STALE_DELETE_LIMIT = 5;

export const REJOIN_CODE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
export const MISSED_STREAK_FOR_DROP = 2;

export const MAX_BODY_BYTES = 8192; // 8 KiB hard cap on request bodies
export const MAX_CHOICE_BYTES = 4096; // 4 KiB cap on serialized choice JSON
export const MAX_CHOICE_DEPTH = 8;

export const MAX_NICKNAME_CHARS = 24;
export const MAX_NICKNAME_BYTES = 64;
export const MAX_PASSPHRASE_BYTES = 256;

export const MAX_PATH_LENGTH = 128;

// 31-character unambiguous uppercase alphabet (no 0, O, 1, I, L).
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;

// Client-generated keys must be 43 base64url chars (32 random bytes, unpadded).
export const CLIENT_KEY_RE = /^[A-Za-z0-9_-]{43}$/;
export const BEARER_KEY_RE = /^[A-Za-z0-9_-]{16,128}$/;
export const REJOIN_CODE_RE = /^[A-Za-z0-9_-]{16,128}$/;

export const DEFAULT_TURNS_LIMIT = 50;
export const MAX_TURNS_LIMIT = 100;

export const CREATE_ROOM_CODE_RETRIES = 3;
