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
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function generateSeatKey() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(input));
  return bytesToHex(new Uint8Array(digest));
}
