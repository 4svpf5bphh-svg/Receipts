// HTTP response builders, CORS, ETag matching, and bounded request body readers.

import { MAX_BODY_BYTES } from "./constants.js";

const decoder = new TextDecoder("utf-8", { fatal: true });

export function fail(status, error, message) {
  return { ok: false, status, error, message };
}

export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function corsHeaders(env) {
  const origin = (env && env.CORS_ORIGIN) || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, If-None-Match",
    "Access-Control-Expose-Headers": "ETag",
    "Access-Control-Max-Age": "86400",
  };
}

export function jsonResponse(body, status, env, extraHeaders = {}) {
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

export function errorResponse(status, error, message, env, extra = {}) {
  return jsonResponse({ error, message, ...extra }, status, env, {
    "Cache-Control": "no-store",
  });
}

export function methodNotAllowed(allow, env) {
  return jsonResponse(
    { error: "method_not_allowed", message: `Allowed methods: ${allow}` },
    405,
    env,
    { Allow: allow, "Cache-Control": "no-store" }
  );
}

export function etagMatches(ifNoneMatch, etag) {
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

export async function drainEmptyBody(request, maxBytes = 256) {
  const declaredLen = request.headers.get("content-length");
  if (declaredLen !== null && Number(declaredLen) > maxBytes) {
    return fail(413, "payload_too_large", "Endpoint does not accept a request body");
  }
  if (!request.body) return { ok: true };
  const reader = request.body.getReader();
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return fail(413, "payload_too_large", "Endpoint does not accept a request body");
    }
  }
  return { ok: true };
}
