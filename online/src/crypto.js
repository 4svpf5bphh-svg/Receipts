// Web Crypto API helpers (zero external dependencies).

import { ROOM_CODE_ALPHABET, ROOM_CODE_LENGTH } from "./constants.js";

const encoder = new TextEncoder();

function bytesToHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomHex(byteCount) {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function generateRoomCode() {
  const alphabetLen = ROOM_CODE_ALPHABET.length;
  const maxUnbiased = Math.floor(256 / alphabetLen) * alphabetLen;
  const buf = new Uint8Array(ROOM_CODE_LENGTH * 2);
  let code = "";
  while (code.length < ROOM_CODE_LENGTH) {
    crypto.getRandomValues(buf);
    for (let i = 0; i < buf.length && code.length < ROOM_CODE_LENGTH; i += 1) {
      if (buf[i] < maxUnbiased) {
        code += ROOM_CODE_ALPHABET[buf[i] % alphabetLen];
      }
    }
  }
  return code;
}

export function generateSeed() {
  return randomHex(8);
}

export function generateRoll() {
  return randomHex(8);
}

export function generateSeatKey() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export function generateRejoinCode() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return bytesToHex(new Uint8Array(digest));
}

// Constant-time string equality via SHA-256 digests so lengths never leak.
export async function timingSafeStringEqual(a, b) {
  const [digestA, digestB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(digestA);
  const bytesB = new Uint8Array(digestB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}
