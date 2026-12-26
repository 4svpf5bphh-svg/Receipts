import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { ROOM_CODE_RE } from "../src/constants.js";
import { generateRoomCode } from "../src/crypto.js";
import {
  TEST_PASSPHRASE,
  createTestHarness,
  makeClientKey,
  sleep,
} from "./helpers.js";

describe("rooms, joining, starting, and key auth", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("serves health, CORS preflight, and unbiased room codes with 0 DB calls", async () => {
    const health = await h.callApi("GET", "/health");
    assert.equal(health.status, 200);
    assert.deepEqual(health.json, { ok: true });
    assert.equal(health.dbCalls, 0);

    const opt = await h.callApi("OPTIONS", "/rooms");
    assert.equal(opt.status, 204);
    assert.equal(opt.headers.get("access-control-allow-origin"), "*");
    assert.equal(opt.dbCalls, 0);

    for (let i = 0; i < 1000; i += 1) {
      const code = generateRoomCode();
      assert.equal(code.length, 6);
      assert.match(code, ROOM_CODE_RE);
    }
  });

  it("creates rooms, hashes keys in D1, supports 2-6 players, and starts cleanly", async () => {
    const created = await h.callApi("POST", "/rooms", {
      body: {
        passphrase: TEST_PASSPHRASE,
        nickname: "fox",
        max_players: 2,
        turn_ttl_seconds: 600,
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.dbCalls, 1);
    assert.match(created.json.code, ROOM_CODE_RE);
    assert.match(created.json.seed, /^[0-9a-f]{16}$/);
    assert.equal(created.json.status, "lobby");
    assert.equal(created.json.turn, 0);
    assert.equal(created.json.seat, 1);
    assert.equal(created.json.host_seat, 1);
    assert.equal(created.json.key.length, 43);

    const storedRows = await h.rawDb
      .prepare("SELECT key_hash FROM players WHERE room_code = ?1")
      .bind(created.json.code)
      .all();
    assert.equal(storedRows.results.length, 1);
    assert.notEqual(storedRows.results[0].key_hash, created.json.key);
    assert.match(storedRows.results[0].key_hash, /^[0-9a-f]{64}$/);

    const earlyStart = await h.callApi("POST", `/rooms/${created.json.code}/start`, {
      key: created.json.key,
    });
    assert.equal(earlyStart.status, 409);
    assert.equal(earlyStart.json.error, "need_more_players");
    assert.equal(earlyStart.dbCalls, 1);

    const dupNick = await h.callApi("POST", `/rooms/${created.json.code}/join`, {
      body: { nickname: "FOX" },
    });
    assert.equal(dupNick.status, 409);
    assert.equal(dupNick.json.error, "nickname_taken");
    assert.equal(dupNick.dbCalls, 1);

    const joined = await h.callApi("POST", `/rooms/${created.json.code}/join`, {
      body: { nickname: "owl" },
    });
    assert.equal(joined.status, 201);
    assert.equal(joined.dbCalls, 1);
    assert.equal(joined.json.seat, 2);
    assert.equal(joined.json.seed, created.json.seed);
    assert.equal(joined.json.status, "active");
    assert.equal(joined.json.turn, 1);
    assert.ok(joined.json.turn_deadline > Date.now());
    assert.notEqual(joined.json.key, created.json.key);

    const lateJoin = await h.callApi("POST", `/rooms/${created.json.code}/join`, {
      body: { nickname: "crow" },
    });
    assert.equal(lateJoin.status, 409);
    assert.equal(lateJoin.json.error, "room_already_started");

    // 6-player room with manual host start at 3 players
    const room6 = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox" },
    });
    assert.equal(room6.status, 201);
    assert.equal(room6.json.max_players, 6);
    const p2 = await h.callApi("POST", `/rooms/${room6.json.code}/join`, {
      body: { nickname: "owl" },
    });
    const p3 = await h.callApi("POST", `/rooms/${room6.json.code}/join`, {
      body: { nickname: "crow" },
    });
    assert.equal(p2.status, 201);
    assert.equal(p3.status, 201);
    assert.equal(p3.json.status, "lobby");

    const nonHostStart = await h.callApi("POST", `/rooms/${room6.json.code}/start`, {
      key: p2.json.key,
    });
    assert.equal(nonHostStart.status, 403);
    assert.equal(nonHostStart.json.error, "host_only");
    assert.equal(nonHostStart.dbCalls, 1);

    const hostStart = await h.callApi("POST", `/rooms/${room6.json.code}/start`, {
      key: room6.json.key,
    });
    assert.equal(hostStart.status, 200);
    assert.equal(hostStart.dbCalls, 1);
    assert.equal(hostStart.json.status, "active");
    assert.equal(hostStart.json.turn, 1);
    assert.equal(hostStart.json.player_count, 3);

    const afterStartJoin = await h.callApi("POST", `/rooms/${room6.json.code}/join`, {
      body: { nickname: "hare" },
    });
    assert.equal(afterStartJoin.status, 409);
    assert.equal(afterStartJoin.json.error, "room_already_started");
  });

  it("preserves falsy JSON choices (0, false, empty string), normalizes lowercase codes, and rejects lobby submits", async () => {
    const created = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox", max_players: 3 },
    });
    assert.equal(created.status, 201);
    const code = created.json.code;

    const inLobby = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: created.json.key,
      body: { choice: 0 },
    });
    assert.equal(inLobby.status, 409);
    assert.equal(inLobby.json.error, "room_not_started");
    assert.equal(inLobby.dbCalls, 1);

    const p2 = await h.callApi("POST", `/rooms/${code.toLowerCase()}/join`, {
      body: { nickname: "owl" },
    });
    const p3 = await h.callApi("POST", `/rooms/${code.toLowerCase()}/join`, {
      body: { nickname: "crow" },
    });
    assert.equal(p2.status, 201);
    assert.equal(p3.status, 201);

    assert.equal(
      (
        await h.callApi("PUT", `/rooms/${code.toLowerCase()}/turns/1/choice`, {
          key: created.json.key,
          body: { choice: 0 },
        })
      ).status,
      200
    );
    // Caller sees their own falsy choice (0) on GET /rooms/:code
    const foxState = await h.callApi("GET", `/rooms/${code}`, { key: created.json.key });
    assert.strictEqual(foxState.json.your_choice, 0);
    assert.equal(typeof foxState.json.your_choice_at, "number");

    assert.equal(
      (
        await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
          key: p2.json.key,
          body: { choice: false },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
          key: p3.json.key,
          body: { choice: "" },
        })
      ).status,
      200
    );

    const turn1 = await h.callApi("GET", `/rooms/${code.toLowerCase()}/turns/1`, {
      key: created.json.key,
    });
    assert.equal(turn1.status, 200);
    assert.match(turn1.json.roll, /^[0-9a-f]{16}$/);
    assert.strictEqual(turn1.json.choices[0].choice, 0);
    assert.strictEqual(turn1.json.choices[1].choice, false);
    assert.strictEqual(turn1.json.choices[2].choice, "");
  });

  it("rejects missing, malformed, wrong, and cross-room keys without modifying DB", async () => {
    const roomA = await h.createStartedRoom({ nicknames: ["fox", "owl"], ttl: 1 });
    const roomB = await h.createStartedRoom({ nicknames: ["hare", "lynx"] });

    const noAuth = await h.callApi("GET", `/rooms/${roomA.code}`);
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.json.error, "missing_key");
    assert.equal(noAuth.dbCalls, 0);

    const badScheme = await h.callApi("GET", `/rooms/${roomA.code}`, {
      headers: { Authorization: "Basic dGVzdDp0ZXN0" },
    });
    assert.equal(badScheme.status, 401);
    assert.equal(badScheme.dbCalls, 0);

    const shortKey = await h.callApi("GET", `/rooms/${roomA.code}`, { key: "too-short" });
    assert.equal(shortKey.status, 401);
    assert.equal(shortKey.dbCalls, 0);

    const wrongKey = makeClientKey();
    await sleep(1150);

    for (const [method, urlPath, body] of [
      ["GET", `/rooms/${roomA.code}`, undefined],
      ["GET", `/rooms/${roomA.code}/turns`, undefined],
      ["GET", `/rooms/${roomA.code}/turns/1`, undefined],
      ["POST", `/rooms/${roomA.code}/start`, undefined],
      ["POST", `/rooms/${roomA.code}/leave`, undefined],
      ["POST", `/rooms/${roomA.code}/seats/1/drop`, undefined],
      ["POST", `/rooms/${roomA.code}/seats/1/rejoin-code`, undefined],
      ["PUT", `/rooms/${roomA.code}/turns/1/choice`, { choice: "intruder" }],
    ]) {
      const res = await h.callApi(method, urlPath, { key: wrongKey, body });
      assert.equal(res.status, 401, `${method} ${urlPath} should return 401`);
      assert.equal(res.json.error, "invalid_key");
      assert.equal(res.rowsWritten, 0, `${method} ${urlPath} must write 0 rows on wrong key`);
    }

    const closedCount = await h.rawDb
      .prepare("SELECT COUNT(*) AS cnt FROM closed_turns WHERE room_code = ?1")
      .bind(roomA.code)
      .first();
    assert.equal(closedCount.cnt, 0);

    const crossRoom = await h.callApi("GET", `/rooms/${roomA.code}`, {
      key: roomB.players[0].key,
    });
    assert.equal(crossRoom.status, 401);

    const crossSubmit = await h.callApi("PUT", `/rooms/${roomA.code}/turns/1/choice`, {
      key: roomB.players[0].key,
      body: { choice: "cross-room" },
    });
    assert.equal(crossSubmit.status, 401);
    assert.equal(crossSubmit.rowsWritten, 0);

    const unknownRoom = await h.callApi("GET", "/rooms/AAAAAA", { key: wrongKey });
    assert.equal(unknownRoom.status, 404);
    assert.equal(unknownRoom.json.error, "room_not_found");
  });
});
