import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { getPlatformProxy } from "wrangler";

import { ROOM_CODE_RE } from "../src/constants.js";
import { generateRoomCode } from "../src/crypto.js";
import worker from "../src/worker.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ONLINE_DIR = path.resolve(__dirname, "..");
const WRANGLER_CONFIG = path.join(ONLINE_DIR, "wrangler.toml");
const MIGRATION_PATH = path.join(ONLINE_DIR, "migrations", "0001_init.sql");

function splitSqlStatements(sql) {
  const withoutComments = sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  return withoutComments
    .split(";")
    .map((stmt) => stmt.trim())
    .filter(Boolean);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createCountingDb(rawDb) {
  const stats = {
    calls: 0,
    batchCalls: 0,
    directCalls: 0,
    rowsRead: 0,
    rowsWritten: 0,
    reset() {
      this.calls = 0;
      this.batchCalls = 0;
      this.directCalls = 0;
      this.rowsRead = 0;
      this.rowsWritten = 0;
    },
  };

  function recordMeta(result) {
    if (result && result.meta) {
      stats.rowsRead += result.meta.rows_read || 0;
      stats.rowsWritten += result.meta.rows_written || 0;
    }
  }

  function wrapStatement(stmt) {
    return {
      __raw: stmt,
      bind(...args) {
        return wrapStatement(stmt.bind(...args));
      },
      async first(...args) {
        stats.calls += 1;
        stats.directCalls += 1;
        return stmt.first(...args);
      },
      async all(...args) {
        stats.calls += 1;
        stats.directCalls += 1;
        const res = await stmt.all(...args);
        recordMeta(res);
        return res;
      },
      async run(...args) {
        stats.calls += 1;
        stats.directCalls += 1;
        const res = await stmt.run(...args);
        recordMeta(res);
        return res;
      },
      async raw(...args) {
        stats.calls += 1;
        stats.directCalls += 1;
        return stmt.raw(...args);
      },
    };
  }

  const db = {
    prepare(sql) {
      return wrapStatement(rawDb.prepare(sql));
    },
    async batch(stmts) {
      stats.calls += 1;
      stats.batchCalls += 1;
      const rawStmts = stmts.map((s) => (s && s.__raw ? s.__raw : s));
      const results = await rawDb.batch(rawStmts);
      for (const r of results) {
        recordMeta(r);
      }
      return results;
    },
    async exec(sql) {
      stats.calls += 1;
      stats.directCalls += 1;
      return rawDb.exec(sql);
    },
  };

  return { db, stats };
}

describe("post-office Worker against local D1", () => {
  let persistDir;
  let proxy;
  let rawDb;
  let counting;
  let env;

  async function callApi(method, urlPath, { key, body, headers = {}, rawBody } = {}) {
    const reqHeaders = new Headers(headers);
    if (key) {
      reqHeaders.set("Authorization", `Bearer ${key}`);
    }
    let payload;
    if (rawBody !== undefined) {
      payload = rawBody;
    } else if (body !== undefined) {
      if (!reqHeaders.has("Content-Type")) {
        reqHeaders.set("Content-Type", "application/json");
      }
      payload = JSON.stringify(body);
    }

    counting.stats.reset();
    const request = new Request(`https://post-office.local${urlPath}`, {
      method,
      headers: reqHeaders,
      body: payload,
    });
    const response = await worker.fetch(request, env);
    const dbCalls = counting.stats.calls;
    const rowsRead = counting.stats.rowsRead;
    const rowsWritten = counting.stats.rowsWritten;
    const text = await response.text();
    let json = null;
    if (text.length > 0) {
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }
    }
    return {
      status: response.status,
      headers: response.headers,
      text,
      json,
      dbCalls,
      rowsRead,
      rowsWritten,
    };
  }

  async function createStartedRoom({ nicknames, maxPlayers = nicknames.length, ttl = 3600 }) {
    const created = await callApi("POST", "/rooms", {
      body: {
        nickname: nicknames[0],
        max_players: maxPlayers,
        turn_ttl_seconds: ttl,
      },
    });
    assert.equal(created.status, 201);
    const code = created.json.code;
    const players = [{ seat: 1, nickname: nicknames[0], key: created.json.key }];

    for (let i = 1; i < nicknames.length; i += 1) {
      const joined = await callApi("POST", `/rooms/${code}/join`, {
        body: { nickname: nicknames[i] },
      });
      assert.equal(joined.status, 201);
      players.push({
        seat: joined.json.seat,
        nickname: nicknames[i],
        key: joined.json.key,
      });
    }

    if (nicknames.length < maxPlayers) {
      const started = await callApi("POST", `/rooms/${code}/start`, {
        key: players[0].key,
      });
      assert.equal(started.status, 200);
      assert.equal(started.json.status, "active");
      assert.equal(started.json.turn, 1);
    }

    return { code, seed: created.json.seed, players };
  }

  before(async () => {
    persistDir = fs.mkdtempSync(path.join(os.tmpdir(), "post-office-test-"));
    proxy = await getPlatformProxy({
      configPath: WRANGLER_CONFIG,
      persist: { path: persistDir },
    });
    rawDb = proxy.env.DB;
    const migrationSql = fs.readFileSync(MIGRATION_PATH, "utf8");
    const statements = splitSqlStatements(migrationSql).map((s) => rawDb.prepare(s));
    await rawDb.batch(statements);

    counting = createCountingDb(rawDb);
    env = { DB: counting.db };
  });

  after(async () => {
    if (proxy) {
      await proxy.dispose();
    }
    if (persistDir) {
      fs.rmSync(persistDir, { recursive: true, force: true });
    }
  });

  it("serves health and CORS preflight with 0 DB calls", async () => {
    const health = await callApi("GET", "/health");
    assert.equal(health.status, 200);
    assert.deepEqual(health.json, { ok: true });
    assert.equal(health.dbCalls, 0);

    const opt = await callApi("OPTIONS", "/rooms");
    assert.equal(opt.status, 204);
    assert.equal(opt.headers.get("access-control-allow-origin"), "*");
    assert.equal(opt.dbCalls, 0);

    for (let i = 0; i < 1000; i += 1) {
      const code = generateRoomCode();
      assert.equal(code.length, 6);
      assert.match(code, ROOM_CODE_RE);
    }
  });

  it("creates rooms, assigns private keys (hashed in D1), supports 2-6 players, and starts cleanly", async () => {
    // 2-player auto-start flow
    const created = await callApi("POST", "/rooms", {
      body: { nickname: "fox", max_players: 2, turn_ttl_seconds: 600 },
    });
    assert.equal(created.status, 201);
    assert.equal(created.dbCalls, 1);
    assert.match(created.json.code, /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/);
    assert.match(created.json.seed, /^[0-9a-f]{16}$/);
    assert.equal(created.json.status, "lobby");
    assert.equal(created.json.turn, 0);
    assert.equal(created.json.seat, 1);
    assert.ok(created.json.key.length >= 40);

    // Private key must not be stored in plaintext in D1.
    const storedRows = await rawDb
      .prepare("SELECT key_hash FROM players WHERE room_code = ?1")
      .bind(created.json.code)
      .all();
    assert.equal(storedRows.results.length, 1);
    assert.notEqual(storedRows.results[0].key_hash, created.json.key);
    assert.match(storedRows.results[0].key_hash, /^[0-9a-f]{64}$/);

    // Cannot start with only 1 player
    const earlyStart = await callApi("POST", `/rooms/${created.json.code}/start`, {
      key: created.json.key,
    });
    assert.equal(earlyStart.status, 409);
    assert.equal(earlyStart.json.error, "need_more_players");
    assert.equal(earlyStart.dbCalls, 1);

    // Duplicate nickname (case-insensitive) refused
    const dupNick = await callApi("POST", `/rooms/${created.json.code}/join`, {
      body: { nickname: "FOX" },
    });
    assert.equal(dupNick.status, 409);
    assert.equal(dupNick.json.error, "nickname_taken");
    assert.equal(dupNick.dbCalls, 1);

    // Second player joins -> auto-starts Turn 1
    const joined = await callApi("POST", `/rooms/${created.json.code}/join`, {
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

    // Third player cannot join after room auto-started
    const lateJoin = await callApi("POST", `/rooms/${created.json.code}/join`, {
      body: { nickname: "crow" },
    });
    assert.equal(lateJoin.status, 409);
    assert.equal(lateJoin.json.error, "room_already_started");

    // 6-player room with manual host start at 3 players
    const room6 = await callApi("POST", "/rooms", { body: { nickname: "fox" } });
    assert.equal(room6.status, 201);
    assert.equal(room6.json.max_players, 6);
    const p2 = await callApi("POST", `/rooms/${room6.json.code}/join`, {
      body: { nickname: "owl" },
    });
    const p3 = await callApi("POST", `/rooms/${room6.json.code}/join`, {
      body: { nickname: "crow" },
    });
    assert.equal(p2.status, 201);
    assert.equal(p3.status, 201);
    assert.equal(p3.json.status, "lobby");

    // Non-host cannot start early
    const nonHostStart = await callApi("POST", `/rooms/${room6.json.code}/start`, {
      key: p2.json.key,
    });
    assert.equal(nonHostStart.status, 403);
    assert.equal(nonHostStart.json.error, "host_only");
    assert.equal(nonHostStart.dbCalls, 1);

    // Host starts early with 3 players
    const hostStart = await callApi("POST", `/rooms/${room6.json.code}/start`, {
      key: room6.json.key,
    });
    assert.equal(hostStart.status, 200);
    assert.equal(hostStart.dbCalls, 1);
    assert.equal(hostStart.json.status, "active");
    assert.equal(hostStart.json.turn, 1);
    assert.equal(hostStart.json.player_count, 3);

    // 4th player cannot join after manual start
    const afterStartJoin = await callApi("POST", `/rooms/${room6.json.code}/join`, {
      body: { nickname: "hare" },
    });
    assert.equal(afterStartJoin.status, 409);
    assert.equal(afterStartJoin.json.error, "room_already_started");
  });

  it("keeps choices strictly sealed until turn closes, allows editing own choice, and reveals on close", async () => {
    const { code, players } = await createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
    });
    const [fox, owl, crow] = players;

    // Fox submits a sealed choice for Turn 1
    const sub1 = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { secret_plan: "vault-north-991", weight: 7 } },
    });
    assert.equal(sub1.status, 200);
    assert.equal(sub1.dbCalls, 1);
    assert.equal(sub1.json.accepted, true);
    assert.equal(sub1.json.turn_closed, false);
    assert.equal(sub1.json.answered_count, 1);

    // Owl inspects room status: sees only who has answered, NEVER Fox's choice
    const state = await callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.equal(state.status, 200);
    assert.equal(state.dbCalls, 1);
    assert.equal(state.rowsWritten, 0);
    assert.equal(state.text.includes("vault-north-991"), false);
    assert.deepEqual(state.json.players, [
      { seat: 1, nickname: "fox", answered: true },
      { seat: 2, nickname: "owl", answered: false },
      { seat: 3, nickname: "crow", answered: false },
    ]);

    // Owl tries to read closed turns list: Turn 1 must not appear yet
    const listBefore = await callApi("GET", `/rooms/${code}/turns`, { key: owl.key });
    assert.equal(listBefore.status, 200);
    assert.equal(listBefore.dbCalls, 1);
    assert.equal(listBefore.rowsWritten, 0);
    assert.deepEqual(listBefore.json.turns, []);
    assert.equal(listBefore.text.includes("vault-north-991"), false);

    // Owl explicitly tries to peek at open Turn 1: must be refused with 403 turn_sealed
    const peekOwl = await callApi("GET", `/rooms/${code}/turns/1`, { key: owl.key });
    assert.equal(peekOwl.status, 403);
    assert.equal(peekOwl.dbCalls, 1);
    assert.equal(peekOwl.rowsWritten, 0);
    assert.equal(peekOwl.json.error, "turn_sealed");
    assert.equal(peekOwl.text.includes("vault-north-991"), false);

    // Even Fox cannot read Turn 1 via closed-turn endpoint before it closes
    const peekFox = await callApi("GET", `/rooms/${code}/turns/1`, { key: fox.key });
    assert.equal(peekFox.status, 403);
    assert.equal(peekFox.json.error, "turn_sealed");
    assert.equal(peekFox.text.includes("vault-north-991"), false);

    // Fox updates their sealed choice before Turn 1 closes
    const sub1Edit = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { secret_plan: "bridge-south-42", weight: 3 } },
    });
    assert.equal(sub1Edit.status, 200);
    assert.equal(sub1Edit.dbCalls, 1);
    assert.equal(sub1Edit.json.turn_closed, false);
    assert.equal(sub1Edit.json.answered_count, 1);

    // Owl submits a JSON array choice; Crow submits a JSON string choice -> Turn 1 closes
    const sub2 = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: owl.key,
      body: { choice: ["step", 2, false] },
    });
    assert.equal(sub2.status, 200);
    assert.equal(sub2.json.turn_closed, false);
    assert.equal(sub2.json.answered_count, 2);

    const sub3 = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: crow.key,
      body: { choice: "pass" },
    });
    assert.equal(sub3.status, 200);
    assert.equal(sub3.dbCalls, 1);
    assert.equal(sub3.json.turn_closed, true);
    assert.equal(sub3.json.current_turn, 2);
    assert.equal(sub3.json.answered_count, 0);

    // Now Turn 1 is revealed cleanly with Fox's edited choice and all JSON types preserved
    const turn1 = await callApi("GET", `/rooms/${code}/turns/1`, { key: owl.key });
    assert.equal(turn1.status, 200);
    assert.equal(turn1.dbCalls, 1);
    assert.equal(turn1.rowsWritten, 0);
    assert.match(turn1.headers.get("cache-control"), /immutable/);
    assert.equal(turn1.json.close_reason, "all_answered");
    assert.equal(turn1.json.choices.length, 3);
    assert.equal(turn1.json.choices[0].seat, 1);
    assert.equal(turn1.json.choices[0].status, "answered");
    assert.deepEqual(turn1.json.choices[0].choice, {
      secret_plan: "bridge-south-42",
      weight: 3,
    });
    assert.equal(turn1.json.choices[1].seat, 2);
    assert.deepEqual(turn1.json.choices[1].choice, ["step", 2, false]);
    assert.equal(turn1.json.choices[2].seat, 3);
    assert.equal(turn1.json.choices[2].choice, "pass");

    // Pending choices for closed Turn 1 must be cleaned up
    const remainingPending = await rawDb
      .prepare("SELECT COUNT(*) AS cnt FROM pending_choices WHERE room_code = ?1 AND turn = 1")
      .bind(code)
      .first();
    assert.equal(remainingPending.cnt, 0);
  });

  it("handles two people answering at once without races or double-closing", async () => {
    const { code, players } = await createStartedRoom({
      nicknames: ["fox", "owl"],
    });
    const [fox, owl] = players;

    const reqA = new Request(`https://post-office.local/rooms/${code}/turns/1/choice`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${fox.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ choice: { pick: "north", value: 1 } }),
    });
    const reqB = new Request(`https://post-office.local/rooms/${code}/turns/1/choice`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${owl.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ choice: { pick: "south", value: 2 } }),
    });

    const [resA, resB] = await Promise.all([
      worker.fetch(reqA, env),
      worker.fetch(reqB, env),
    ]);
    assert.equal(resA.status, 200);
    assert.equal(resB.status, 200);

    const bodyA = await resA.json();
    const bodyB = await resB.json();
    assert.equal(bodyA.accepted, true);
    assert.equal(bodyB.accepted, true);

    // Exactly one of the two concurrent requests closed Turn 1
    assert.equal(Number(bodyA.turn_closed) + Number(bodyB.turn_closed), 1);

    // Room must be cleanly on Turn 2 (never skipped to Turn 3)
    const state = await callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(state.status, 200);
    assert.equal(state.json.turn, 2);
    assert.equal(state.json.closed_turns_count, 1);

    // Closed Turn 1 must contain both choices in seat order
    const turns = await callApi("GET", `/rooms/${code}/turns`, { key: owl.key });
    assert.equal(turns.status, 200);
    assert.equal(turns.json.turns.length, 1);
    assert.equal(turns.json.turns[0].turn, 1);
    assert.equal(turns.json.turns[0].close_reason, "all_answered");
    assert.deepEqual(turns.json.turns[0].choices[0].choice, { pick: "north", value: 1 });
    assert.deepEqual(turns.json.turns[0].choices[1].choice, { pick: "south", value: 2 });
  });

  it("handles all 6 players answering at once and simultaneous last-seat joins safely", async () => {
    // Race on the final seat of a 2-player room
    const room = await callApi("POST", "/rooms", {
      body: { nickname: "fox", max_players: 2 },
    });
    const code2 = room.json.code;
    const [joinA, joinB] = await Promise.all([
      worker.fetch(
        new Request(`https://post-office.local/rooms/${code2}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nickname: "owl" }),
        }),
        env
      ),
      worker.fetch(
        new Request(`https://post-office.local/rooms/${code2}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nickname: "crow" }),
        }),
        env
      ),
    ]);
    const joinStatuses = [joinA.status, joinB.status].sort();
    assert.deepEqual(joinStatuses, [201, 409]);

    // 6-player room: all 6 answer Turn 1 simultaneously
    const { code, players } = await createStartedRoom({
      nicknames: ["fox", "owl", "crow", "hare", "lynx", "wren"],
    });
    const responses = await Promise.all(
      players.map((p) =>
        worker.fetch(
          new Request(`https://post-office.local/rooms/${code}/turns/1/choice`, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${p.key}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ choice: { seat_pick: p.seat } }),
          }),
          env
        )
      )
    );
    const payloads = await Promise.all(responses.map((r) => r.json()));
    for (const r of responses) assert.equal(r.status, 200);
    assert.equal(
      payloads.filter((p) => p.turn_closed).length,
      1,
      "Exactly one submission should close the turn"
    );

    const turn1 = await callApi("GET", `/rooms/${code}/turns/1`, { key: players[0].key });
    assert.equal(turn1.status, 200);
    assert.equal(turn1.json.choices.length, 6);
    assert.deepEqual(
      turn1.json.choices.map((c) => [c.seat, c.choice.seat_pick]),
      [
        [1, 1],
        [2, 2],
        [3, 3],
        [4, 4],
        [5, 5],
        [6, 6],
      ]
    );
  });

  it("handles edit-vs-final-submit race cleanly without corrupting Turn 1 or Turn 2", async () => {
    const { code, players } = await createStartedRoom({
      nicknames: ["fox", "owl"],
    });
    const [fox, owl] = players;

    const first = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "initial" },
    });
    assert.equal(first.status, 200);

    const [editRes, closeRes] = await Promise.all([
      worker.fetch(
        new Request(`https://post-office.local/rooms/${code}/turns/1/choice`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${fox.key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ choice: "updated" }),
        }),
        env
      ),
      worker.fetch(
        new Request(`https://post-office.local/rooms/${code}/turns/1/choice`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${owl.key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ choice: "closing" }),
        }),
        env
      ),
    ]);

    assert.equal(closeRes.status, 200);
    assert.ok(editRes.status === 200 || editRes.status === 409);

    const turn1 = await callApi("GET", `/rooms/${code}/turns/1`, { key: fox.key });
    assert.equal(turn1.status, 200);
    const expectedFox = editRes.status === 200 ? "updated" : "initial";
    assert.equal(turn1.json.choices[0].choice, expectedFox);
    assert.equal(turn1.json.choices[1].choice, "closing");

    // Turn 2 must have zero stray answers
    const state = await callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(state.json.turn, 2);
    assert.deepEqual(
      state.json.players.map((p) => p.answered),
      [false, false]
    );
  });

  it("refuses late answers after deadline passes, records missed answers, and lazily closes on read", async () => {
    const { code, players } = await createStartedRoom({
      nicknames: ["fox", "owl"],
      ttl: 1,
    });
    const [fox, owl] = players;

    // Fox answers Turn 1 on time
    const onTime = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { action: "dig" } },
    });
    assert.equal(onTime.status, 200);
    assert.equal(onTime.json.turn_closed, false);

    // Wait past the 1-second deadline
    await sleep(1150);

    // Owl submits a LATE answer for Turn 1 -> must be rejected in 1 DB call
    const late = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: owl.key,
      body: { choice: { action: "too-late" } },
    });
    assert.equal(late.status, 409);
    assert.equal(late.dbCalls, 1);
    assert.equal(late.json.error, "turn_closed");
    assert.equal(late.json.current_turn, 2);

    // Closed Turn 1 shows Fox answered and Owl missed
    const turns = await callApi("GET", `/rooms/${code}/turns`, { key: fox.key });
    assert.equal(turns.status, 200);
    assert.equal(turns.dbCalls, 1);
    assert.equal(turns.json.turns.length, 1);
    assert.equal(turns.json.turns[0].close_reason, "deadline");
    assert.deepEqual(turns.json.turns[0].choices[0], {
      seat: 1,
      nickname: "fox",
      status: "answered",
      choice: { action: "dig" },
      submitted_at: turns.json.turns[0].choices[0].submitted_at,
    });
    assert.deepEqual(turns.json.turns[0].choices[1], {
      seat: 2,
      nickname: "owl",
      status: "missed",
      choice: null,
      submitted_at: null,
    });

    // Owl's late Turn 1 submission did NOT spill into Turn 2
    const state = await callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.equal(state.json.turn, 2);
    assert.deepEqual(
      state.json.players.map((p) => p.answered),
      [false, false]
    );

    // Now let Turn 2 also expire with nobody answering, and lazily close it on GET /turns
    await sleep(1150);
    const afterT2 = await callApi("GET", `/rooms/${code}/turns`, { key: owl.key });
    assert.equal(afterT2.status, 200);
    assert.equal(afterT2.dbCalls, 2); // 1 read + 1 lazy-close write
    assert.equal(afterT2.json.current_turn, 3);
    assert.equal(afterT2.json.turns.length, 2);
    assert.equal(afterT2.json.turns[1].turn, 2);
    assert.equal(afterT2.json.turns[1].close_reason, "deadline");
    assert.equal(afterT2.json.turns[1].choices[0].status, "missed");
    assert.equal(afterT2.json.turns[1].choices[1].status, "missed");

    // Subsequent read does NOT write again (1 DB call, 0 writes)
    const afterT2Again = await callApi("GET", `/rooms/${code}/turns`, { key: owl.key });
    assert.equal(afterT2Again.status, 200);
    assert.equal(afterT2Again.dbCalls, 1);
    assert.equal(afterT2Again.rowsWritten, 0);

    // Let Turn 3 expire and verify GET /rooms/:code lazily closes it to Turn 4
    await sleep(1150);
    const stateAfterT3 = await callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(stateAfterT3.status, 200);
    assert.equal(stateAfterT3.dbCalls, 2);
    assert.equal(stateAfterT3.json.turn, 4);
    assert.equal(stateAfterT3.json.closed_turns_count, 3);

    // Let Turn 4 expire and verify GET /rooms/:code/turns/4 lazily closes and returns Turn 4
    await sleep(1150);
    const t4 = await callApi("GET", `/rooms/${code}/turns/4`, { key: owl.key });
    assert.equal(t4.status, 200);
    assert.equal(t4.dbCalls, 2);
    assert.equal(t4.json.turn, 4);
    assert.equal(t4.json.close_reason, "deadline");
    assert.equal(t4.json.choices[0].status, "missed");
    assert.equal(t4.json.choices[1].status, "missed");
  });

  it("preserves falsy JSON choices (0, false, empty string), normalizes lowercase codes, and rejects lobby submits", async () => {
    const created = await callApi("POST", "/rooms", {
      body: { nickname: "fox", max_players: 3 },
    });
    assert.equal(created.status, 201);
    const code = created.json.code;

    // Submitting a choice while still in lobby must be refused
    const inLobby = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: created.json.key,
      body: { choice: 0 },
    });
    assert.equal(inLobby.status, 409);
    assert.equal(inLobby.json.error, "room_not_started");
    assert.equal(inLobby.dbCalls, 1);

    // Lowercase room codes are normalized cleanly
    const p2 = await callApi("POST", `/rooms/${code.toLowerCase()}/join`, {
      body: { nickname: "owl" },
    });
    const p3 = await callApi("POST", `/rooms/${code.toLowerCase()}/join`, {
      body: { nickname: "crow" },
    });
    assert.equal(p2.status, 201);
    assert.equal(p3.status, 201);
    assert.equal(p3.json.status, "active");

    // Submit 0, false, and "" — none may be confused with missed (null)
    assert.equal(
      (
        await callApi("PUT", `/rooms/${code.toLowerCase()}/turns/1/choice`, {
          key: created.json.key,
          body: { choice: 0 },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
          key: p2.json.key,
          body: { choice: false },
        })
      ).status,
      200
    );
    assert.equal(
      (
        await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
          key: p3.json.key,
          body: { choice: "" },
        })
      ).status,
      200
    );

    const turn1 = await callApi("GET", `/rooms/${code.toLowerCase()}/turns/1`, {
      key: created.json.key,
    });
    assert.equal(turn1.status, 200);
    assert.equal(turn1.json.choices[0].status, "answered");
    assert.strictEqual(turn1.json.choices[0].choice, 0);
    assert.equal(turn1.json.choices[1].status, "answered");
    assert.strictEqual(turn1.json.choices[1].choice, false);
    assert.equal(turn1.json.choices[2].status, "answered");
    assert.strictEqual(turn1.json.choices[2].choice, "");
  });

  it("rejects missing, malformed, wrong, and cross-room keys without modifying DB", async () => {
    const roomA = await createStartedRoom({ nicknames: ["fox", "owl"], ttl: 1 });
    const roomB = await createStartedRoom({ nicknames: ["hare", "lynx"] });

    // Missing auth header -> 0 DB calls
    const noAuth = await callApi("GET", `/rooms/${roomA.code}`);
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.json.error, "missing_key");
    assert.equal(noAuth.dbCalls, 0);

    // Malformed auth header -> 0 DB calls
    const badScheme = await callApi("GET", `/rooms/${roomA.code}`, {
      headers: { Authorization: "Basic dGVzdDp0ZXN0" },
    });
    assert.equal(badScheme.status, 401);
    assert.equal(badScheme.dbCalls, 0);

    const shortKey = await callApi("GET", `/rooms/${roomA.code}`, {
      key: "too-short",
    });
    assert.equal(shortKey.status, 401);
    assert.equal(shortKey.dbCalls, 0);

    // Random well-formed wrong key across every authenticated endpoint
    const wrongKey = randomBytes(32).toString("base64url");

    // Let Room A's deadline expire to prove wrong keys CANNOT trigger lazy-close writes
    await sleep(1150);

    for (const [method, urlPath, body] of [
      ["GET", `/rooms/${roomA.code}`, undefined],
      ["GET", `/rooms/${roomA.code}/turns`, undefined],
      ["GET", `/rooms/${roomA.code}/turns/1`, undefined],
      ["POST", `/rooms/${roomA.code}/start`, undefined],
      ["PUT", `/rooms/${roomA.code}/turns/1/choice`, { choice: "intruder" }],
    ]) {
      const res = await callApi(method, urlPath, { key: wrongKey, body });
      assert.equal(res.status, 401, `${method} ${urlPath} should return 401`);
      assert.equal(res.json.error, "invalid_key");
      assert.equal(res.rowsWritten, 0, `${method} ${urlPath} must write 0 rows on wrong key`);
    }

    // Confirm Turn 1 in Room A was NOT closed by unauthorized requests
    const closedCount = await rawDb
      .prepare("SELECT COUNT(*) AS cnt FROM closed_turns WHERE room_code = ?1")
      .bind(roomA.code)
      .first();
    assert.equal(closedCount.cnt, 0);

    // Valid key from Room B cannot access Room A
    const crossRoom = await callApi("GET", `/rooms/${roomA.code}`, {
      key: roomB.players[0].key,
    });
    assert.equal(crossRoom.status, 401);
    assert.equal(crossRoom.json.error, "invalid_key");

    const crossSubmit = await callApi("PUT", `/rooms/${roomA.code}/turns/1/choice`, {
      key: roomB.players[0].key,
      body: { choice: "cross-room" },
    });
    assert.equal(crossSubmit.status, 401);
    assert.equal(crossSubmit.rowsWritten, 0);

    // Unknown room with valid-format key -> 404
    const unknownRoom = await callApi("GET", "/rooms/AAAAAA", { key: wrongKey });
    assert.equal(unknownRoom.status, 404);
    assert.equal(unknownRoom.json.error, "room_not_found");
  });

  it("lets a returning player fetch all closed turns in order with pagination and ETag 304", async () => {
    const { code, players } = await createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
    });
    const [fox, owl, crow] = players;

    // Play 4 complete turns while crow only submits choices (never fetches turns until later)
    for (let t = 1; t <= 4; t += 1) {
      for (const p of players) {
        const res = await callApi("PUT", `/rooms/${code}/turns/${t}/choice`, {
          key: p.key,
          body: { choice: { t, by: p.nickname } },
        });
        assert.equal(res.status, 200);
      }
    }

    // Simulate crow returning days later: fetch every closed turn in order via pagination
    const page1 = await callApi("GET", `/rooms/${code}/turns?after=0&limit=2`, {
      key: crow.key,
    });
    assert.equal(page1.status, 200);
    assert.equal(page1.dbCalls, 1);
    assert.deepEqual(
      page1.json.turns.map((t) => t.turn),
      [1, 2]
    );
    assert.equal(page1.json.has_more, true);
    assert.equal(page1.json.next_after, 2);

    const page2 = await callApi("GET", `/rooms/${code}/turns?after=2&limit=2`, {
      key: crow.key,
    });
    assert.equal(page2.status, 200);
    assert.equal(page2.dbCalls, 1);
    assert.deepEqual(
      page2.json.turns.map((t) => t.turn),
      [3, 4]
    );
    assert.equal(page2.json.has_more, false);
    assert.equal(page2.json.next_after, 4);

    // Fetch all in one call
    const all = await callApi("GET", `/rooms/${code}/turns`, { key: crow.key });
    assert.equal(all.status, 200);
    assert.equal(all.dbCalls, 1);
    assert.deepEqual(
      all.json.turns.map((t) => t.turn),
      [1, 2, 3, 4]
    );

    // ETag revalidation returns 304 Not Modified without changing body
    const turnsEtag = all.headers.get("etag");
    assert.ok(turnsEtag);
    const turns304 = await callApi("GET", `/rooms/${code}/turns`, {
      key: crow.key,
      headers: { "If-None-Match": turnsEtag },
    });
    assert.equal(turns304.status, 304);
    assert.equal(turns304.text, "");
    assert.equal(turns304.dbCalls, 1);

    // Submitting a choice on Turn 5 must NOT invalidate GET /turns ETag until Turn 5 closes
    await callApi("PUT", `/rooms/${code}/turns/5/choice`, {
      key: fox.key,
      body: { choice: "turn5-fox" },
    });
    const still304 = await callApi("GET", `/rooms/${code}/turns`, {
      key: crow.key,
      headers: { "If-None-Match": turnsEtag },
    });
    assert.equal(still304.status, 304);

    // Room status ETag returns 304 when unchanged, and 200 when someone answers
    const room1 = await callApi("GET", `/rooms/${code}`, { key: crow.key });
    const roomEtag = room1.headers.get("etag");
    const room304 = await callApi("GET", `/rooms/${code}`, {
      key: crow.key,
      headers: { "If-None-Match": roomEtag },
    });
    assert.equal(room304.status, 304);

    await callApi("PUT", `/rooms/${code}/turns/5/choice`, {
      key: owl.key,
      body: { choice: "turn5-owl" },
    });
    const roomChanged = await callApi("GET", `/rooms/${code}`, {
      key: crow.key,
      headers: { "If-None-Match": roomEtag },
    });
    assert.equal(roomChanged.status, 200);
    assert.notEqual(roomChanged.headers.get("etag"), roomEtag);

    // Individual closed turn ETag returns 304
    const t1 = await callApi("GET", `/rooms/${code}/turns/1`, { key: crow.key });
    const t1Etag = t1.headers.get("etag");
    const t1Again = await callApi("GET", `/rooms/${code}/turns/1`, {
      key: crow.key,
      headers: { "If-None-Match": t1Etag },
    });
    assert.equal(t1Again.status, 304);
  });

  it("enforces size limits and refuses bad input with 0 DB calls", async () => {
    const { code, players } = await createStartedRoom({ nicknames: ["fox", "owl"] });
    const [fox] = players;

    // Invalid room code (contains forbidden 0/O/1/I/L or wrong length)
    for (const badCode of ["ABC", "ABCDEFG", "000000", "OOOOOO", "111111", "BAD!@#"]) {
      const res = await callApi("GET", `/rooms/${badCode}`, { key: fox.key });
      assert.equal(res.status, 400, `code ${badCode} should be 400`);
      assert.equal(res.dbCalls, 0);
    }

    // Bad nicknames
    for (const badNick of ["", "   ", "a".repeat(25), "bad\nname", "bad\u0000name", 123, null]) {
      const res = await callApi("POST", "/rooms", { body: { nickname: badNick } });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    // Bad max_players
    for (const badMax of [0, 1, 7, 2.5, "3", null]) {
      const res = await callApi("POST", "/rooms", {
        body: { nickname: "fox", max_players: badMax },
      });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    // Bad turn_ttl_seconds
    for (const badTtl of [0, -10, 2592001, 1.5, "60"]) {
      const res = await callApi("POST", "/rooms", {
        body: { nickname: "fox", turn_ttl_seconds: badTtl },
      });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    // Unknown fields
    const extraField = await callApi("POST", "/rooms", {
      body: { nickname: "fox", admin: true },
    });
    assert.equal(extraField.status, 400);
    assert.equal(extraField.json.error, "unknown_field");
    assert.equal(extraField.dbCalls, 0);

    // Wrong Content-Type
    const wrongCt = await callApi("POST", "/rooms", {
      headers: { "Content-Type": "text/plain" },
      rawBody: '{"nickname":"fox"}',
    });
    assert.equal(wrongCt.status, 415);
    assert.equal(wrongCt.dbCalls, 0);

    // Invalid JSON and non-object JSON
    const brokenJson = await callApi("POST", "/rooms", {
      headers: { "Content-Type": "application/json" },
      rawBody: "{not json",
    });
    assert.equal(brokenJson.status, 400);
    assert.equal(brokenJson.dbCalls, 0);

    const arrayBody = await callApi("POST", "/rooms", {
      headers: { "Content-Type": "application/json" },
      rawBody: '["fox"]',
    });
    assert.equal(arrayBody.status, 400);
    assert.equal(arrayBody.dbCalls, 0);

    // Oversized body (> 8 KiB)
    const hugeBody = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "x".repeat(9000) },
    });
    assert.equal(hugeBody.status, 413);
    assert.equal(hugeBody.dbCalls, 0);

    // Oversized choice (> 4 KiB serialized, within 8 KiB body)
    const hugeChoice = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "x".repeat(4200) },
    });
    assert.equal(hugeChoice.status, 413);
    assert.equal(hugeChoice.json.error, "choice_too_large");
    assert.equal(hugeChoice.dbCalls, 0);

    // Choice too deeply nested (> 8 levels)
    let deep = "leaf";
    for (let i = 0; i < 10; i += 1) deep = { nested: deep };
    const deepChoice = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: deep },
    });
    assert.equal(deepChoice.status, 400);
    assert.equal(deepChoice.json.error, "choice_too_deep");
    assert.equal(deepChoice.dbCalls, 0);

    // Null or missing choice
    const nullChoice = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: null },
    });
    assert.equal(nullChoice.status, 400);
    assert.equal(nullChoice.dbCalls, 0);

    const missingChoice = await callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: {},
    });
    assert.equal(missingChoice.status, 400);
    assert.equal(missingChoice.dbCalls, 0);

    // Bad turn numbers
    for (const badTurn of ["0", "-1", "abc", "1001"]) {
      const res = await callApi("PUT", `/rooms/${code}/turns/${badTurn}/choice`, {
        key: fox.key,
        body: { choice: 1 },
      });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    // Future turn refused (1 DB call)
    const futureTurn = await callApi("PUT", `/rooms/${code}/turns/2/choice`, {
      key: fox.key,
      body: { choice: 1 },
    });
    assert.equal(futureTurn.status, 409);
    assert.equal(futureTurn.json.error, "turn_not_open");
    assert.equal(futureTurn.dbCalls, 1);

    // Bad query params on GET /turns
    for (const qs of ["?after=-1", "?limit=0", "?limit=101", "?unknown=1"]) {
      const res = await callApi("GET", `/rooms/${code}/turns${qs}`, { key: fox.key });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    // Overlong path
    const longPath = await callApi("GET", `/${"a".repeat(140)}`);
    assert.equal(longPath.status, 414);
    assert.equal(longPath.dbCalls, 0);

    // Unsupported HTTP method
    const badMethod = await callApi("DELETE", "/rooms");
    assert.equal(badMethod.status, 405);
    assert.match(badMethod.headers.get("allow"), /POST/);
    assert.equal(badMethod.dbCalls, 0);
  });
});
