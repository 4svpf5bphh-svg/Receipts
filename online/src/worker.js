// Cloudflare Worker entry point and URL router for the post-office service.
// Plain ES module JavaScript with zero external libraries.

import { MAX_PATH_LENGTH } from "./constants.js";
import {
  handleCreateRoom,
  handleGetRoom,
  handleJoinRoom,
  handleStartRoom,
} from "./handlers/rooms.js";
import { handleDropSeat, handleLeaveRoom } from "./handlers/seats-leave.js";
import { handleCreateRejoinCode, handleRejoin } from "./handlers/seats-rejoin.js";
import {
  handleGetClosedTurn,
  handleGetClosedTurns,
  handleSubmitChoice,
} from "./handlers/turns.js";
import { corsHeaders, errorResponse, jsonResponse, methodNotAllowed } from "./http.js";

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

      // GET /rooms/:code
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

      // POST /rooms/:code/leave
      if (segments.length === 3 && segments[0] === "rooms" && segments[2] === "leave") {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleLeaveRoom(request, env, segments[1]);
      }

      // POST /rooms/:code/rejoin
      if (segments.length === 3 && segments[0] === "rooms" && segments[2] === "rejoin") {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleRejoin(request, env, segments[1]);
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

      // POST /rooms/:code/seats/:seat/drop
      if (
        segments.length === 5 &&
        segments[0] === "rooms" &&
        segments[2] === "seats" &&
        segments[4] === "drop"
      ) {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleDropSeat(request, env, segments[1], segments[3]);
      }

      // POST /rooms/:code/seats/:seat/rejoin-code
      if (
        segments.length === 5 &&
        segments[0] === "rooms" &&
        segments[2] === "seats" &&
        segments[4] === "rejoin-code"
      ) {
        if (request.method !== "POST") return methodNotAllowed("POST, OPTIONS", env);
        return await handleCreateRejoinCode(request, env, segments[1], segments[3]);
      }

      return errorResponse(404, "not_found", "Unknown endpoint", env);
    } catch (err) {
      console.error("Unhandled worker error:", err);
      return errorResponse(500, "internal_error", "Internal server error", env);
    }
  },
};
