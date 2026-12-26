import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { STALE_ROOM_MS } from "../src/constants.js";
import { sha256Hex } from "../src/crypto.js";
import { TEST_PASSPHRASE, createTestHarness } from "./helpers.js";

describe("room cap (200) and stale room cleanup (>60 days)", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("deletes up to 5 stale (>60d) rooms across all tables while sparing live and future-deadline rooms", async () => {
    await h.rawDb.prepare("DELETE FROM rooms").run();

    const now = Date.now();
    const veryOld = now - STALE_ROOM_MS - 10_000;
    const futureDeadline = now + 86_400_000;

    async function seedFullRoom(roomCode, { lastActivity, deadline, status }) {
      const k1 = await sha256Hex(`key-${roomCode}-1`);
      const rc = await sha256Hex(`rc-${roomCode}-1`);
      await h.rawDb.batch([
        h.rawDb
          .prepare(
            `INSERT INTO rooms
               (code, seed, status, max_players, player_count, turn, turn_ttl_ms, turn_opened_at, turn_deadline, version, created_at, last_activity_at)
             VALUES (?1, '0123456789abcdef', ?2, 2, 1, 2, 86400000, ?3, ?4, 1, ?3, ?5)`
          )
          .bind(roomCode, status, lastActivity, deadline, lastActivity),
        h.rawDb
          .prepare(
            `INSERT INTO players (room_code, seat, nickname, nickname_norm, key_hash, status, missed_streak, joined_at)
             VALUES (?1, 1, 'fox', 'fox', ?2, 'in', 0, ?3)`
          )
          .bind(roomCode, k1, lastActivity),
        h.rawDb
          .prepare(
            `INSERT INTO pending_choices (room_code, turn, seat, choice_json, sealed_key_hash, updated_at)
             VALUES (?1, 2, 1, '"wait"', ?2, ?3)`
          )
          .bind(roomCode, k1, lastActivity),
        h.rawDb
          .prepare(
            `INSERT INTO closed_turns (room_code, turn, opened_at, closed_at, close_reason, roll, results_json)
             VALUES (?1, 1, ?2, ?2, 'all_answered', 'abcdef0123456789', '[]')`
          )
          .bind(roomCode, lastActivity),
        h.rawDb
          .prepare(
            `INSERT INTO rejoin_codes (room_code, seat, code_hash, issued_by_seat, created_at, expires_at)
             VALUES (?1, 1, ?2, 1, ?3, ?4)`
          )
          .bind(roomCode, rc, lastActivity, lastActivity + 86_400_000),
      ]);
    }

    for (let i = 0; i < 6; i += 1) {
      await seedFullRoom(`OLDAA${i + 2}`, {
        lastActivity: veryOld - (6 - i) * 1000,
        deadline: i % 2 === 0 ? null : veryOld,
        status: i % 2 === 0 ? "finished" : "active",
      });
    }
    await seedFullRoom("FUTUR2", {
      lastActivity: veryOld - 99_000,
      deadline: futureDeadline,
      status: "active",
    });
    await seedFullRoom("LIVER2", {
      lastActivity: now - 1000,
      deadline: futureDeadline,
      status: "active",
    });

    const created = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox" },
    });
    assert.equal(created.status, 201);
    assert.equal(created.dbCalls, 1);

    // Oldest 5 stale rooms must leave 0 rows in ANY table
    for (const gone of ["OLDAA2", "OLDAA3", "OLDAA4", "OLDAA5", "OLDAA6"]) {
      for (const table of ["rooms", "players", "pending_choices", "closed_turns", "rejoin_codes"]) {
        const col = table === "rooms" ? "code" : "room_code";
        const row = await h.rawDb
          .prepare(`SELECT COUNT(*) AS cnt FROM ${table} WHERE ${col} = ?1`)
          .bind(gone)
          .first();
        assert.equal(row.cnt, 0, `${gone} should have 0 rows left in ${table}`);
      }
    }

    // 6th stale room (delete cap 5), future-deadline room, and live room remain completely intact
    for (const kept of ["OLDAA7", "FUTUR2", "LIVER2", created.json.code]) {
      const row = await h.rawDb
        .prepare("SELECT COUNT(*) AS cnt FROM rooms WHERE code = ?1")
        .bind(kept)
        .first();
      assert.equal(row.cnt, 1, `${kept} must remain`);
    }
    for (const live of ["FUTUR2", "LIVER2"]) {
      for (const table of ["players", "pending_choices", "closed_turns", "rejoin_codes"]) {
        const row = await h.rawDb
          .prepare(`SELECT COUNT(*) AS cnt FROM ${table} WHERE room_code = ?1`)
          .bind(live)
          .first();
        assert.equal(row.cnt, 1, `${live} child rows in ${table} must be untouched`);
      }
    }
  });

  it("caps total rooms at 200 even when many rooms are created at the same moment", async () => {
    await h.rawDb.prepare("DELETE FROM rooms").run();
    const now = Date.now();
    const stmts = [];
    for (let i = 0; i < 195; i += 1) {
      const code = `CAP${String(i).padStart(3, "0")}`;
      stmts.push(
        h.rawDb
          .prepare(
            `INSERT INTO rooms
               (code, seed, status, max_players, player_count, turn, turn_ttl_ms, version, created_at, last_activity_at)
             VALUES (?1, '0123456789abcdef', 'lobby', 2, 1, 0, 86400000, 1, ?2, ?2)`
          )
          .bind(code, now)
      );
    }
    await h.rawDb.batch(stmts);

    const responses = await Promise.all(
      Array.from({ length: 15 }, (_, idx) =>
        h.rawFetch("POST", "/rooms", {
          body: { passphrase: TEST_PASSPHRASE, nickname: `fox${idx}` },
        })
      )
    );
    const statuses = responses.map((r) => r.status);
    assert.equal(statuses.filter((s) => s === 201).length, 5);
    assert.equal(statuses.filter((s) => s === 503).length, 10);

    const total = await h.rawDb.prepare("SELECT COUNT(*) AS cnt FROM rooms").first();
    assert.equal(total.cnt, 200);
  });
});
