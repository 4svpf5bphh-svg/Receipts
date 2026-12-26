import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { TEST_PASSPHRASE, createTestHarness, makeClientKey } from "./helpers.js";

describe("client-generated keys, idempotent join/rejoin, and rejoin codes", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("accepts optional 43-char client key on join and safely replays lost join replies even after start", async () => {
    const created = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox", max_players: 2 },
    });
    assert.equal(created.status, 201);
    const code = created.json.code;

    // Invalid client key length rejected with 0 DB calls
    const badKey = await h.callApi("POST", `/rooms/${code}/join`, {
      body: { nickname: "owl", key: "too-short" },
    });
    assert.equal(badKey.status, 400);
    assert.equal(badKey.json.error, "invalid_key_format");
    assert.equal(badKey.dbCalls, 0);

    const owlKey = makeClientKey();
    const firstJoin = await h.callApi("POST", `/rooms/${code}/join`, {
      body: { nickname: "owl", key: owlKey },
    });
    assert.equal(firstJoin.status, 201);
    assert.equal(firstJoin.dbCalls, 1);
    assert.equal(firstJoin.json.seat, 2);
    assert.equal(firstJoin.json.key, owlKey);
    assert.equal(firstJoin.json.status, "active");

    // Repeated join with the same key returns the same seat even though room is full & started!
    const retryJoin = await h.callApi("POST", `/rooms/${code}/join`, {
      body: { nickname: "owl", key: owlKey },
    });
    assert.equal(retryJoin.status, 200);
    assert.equal(retryJoin.dbCalls, 1);
    assert.equal(retryJoin.rowsWritten, 0);
    assert.equal(retryJoin.json.seat, 2);
    assert.equal(retryJoin.json.nickname, "owl");
    assert.equal(retryJoin.json.key, owlKey);
    assert.equal(retryJoin.json.player_count, 2);

    // Key is stored only as hash in D1
    const row = await h.rawDb
      .prepare("SELECT key_hash FROM players WHERE room_code = ?1 AND seat = 2")
      .bind(code)
      .first();
    assert.notEqual(row.key_hash, owlKey);
    assert.match(row.key_hash, /^[0-9a-f]{64}$/);
  });

  it("enforces rejoin code permissions, audit visibility, idempotent replay, expiry, and old-key revocation", async () => {
    const { code, players } = await h.createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
    });
    const [fox, owl, crow] = players;

    // Non-host cannot make a rejoin code for another non-host or for self
    const bad1 = await h.callApi("POST", `/rooms/${code}/seats/3/rejoin-code`, {
      key: owl.key,
    });
    assert.equal(bad1.status, 403);
    assert.equal(bad1.json.error, "rejoin_code_not_allowed");

    const badSelf = await h.callApi("POST", `/rooms/${code}/seats/1/rejoin-code`, {
      key: fox.key,
    });
    assert.equal(badSelf.status, 400);
    assert.equal(badSelf.json.error, "cannot_rejoin_self");

    // Non-host active player CAN make a rejoin code for the host (seat 1)
    const hostRc = await h.callApi("POST", `/rooms/${code}/seats/1/rejoin-code`, {
      key: owl.key,
    });
    assert.equal(hostRc.status, 201);
    assert.equal(hostRc.dbCalls, 1);
    assert.equal(hostRc.json.seat, 1);
    assert.equal(hostRc.json.issued_by_seat, 2);
    assert.ok(hostRc.json.rejoin_code.length >= 32);

    // Code is stored only as a hash in D1
    const rcRow = await h.rawDb
      .prepare("SELECT code_hash FROM rejoin_codes WHERE room_code = ?1 AND seat = 1")
      .bind(code)
      .first();
    assert.notEqual(rcRow.code_hash, hostRc.json.rejoin_code);
    assert.match(rcRow.code_hash, /^[0-9a-f]{64}$/);

    // A newer rejoin code replaces the older one
    const hostRc2 = await h.callApi("POST", `/rooms/${code}/seats/1/rejoin-code`, {
      key: crow.key,
    });
    assert.equal(hostRc2.status, 201);
    assert.notEqual(hostRc2.json.rejoin_code, hostRc.json.rejoin_code);

    // Everybody in the room can see that a rejoin code was made, by whom, and not yet used
    const roomView = await h.callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.equal(roomView.json.players[0].rejoin.issued_by_seat, 3);
    assert.equal(roomView.json.players[0].rejoin.used_at, null);
    assert.equal(roomView.text.includes(hostRc2.json.rejoin_code), false);

    // Older replaced code is refused
    const oldCodeTry = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: hostRc.json.rejoin_code },
    });
    assert.equal(oldCodeTry.status, 401);
    assert.equal(oldCodeTry.json.error, "invalid_rejoin_code");

    // Redeem newer code with a phone-generated key
    const newFoxKey = makeClientKey();
    const rejoined = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: hostRc2.json.rejoin_code, key: newFoxKey },
    });
    assert.equal(rejoined.status, 200);
    assert.equal(rejoined.dbCalls, 1);
    assert.equal(rejoined.json.seat, 1);
    assert.equal(rejoined.json.nickname, "fox");
    assert.equal(rejoined.json.key, newFoxKey);

    // Repeated rejoin with same code + same key safely returns the seat
    const replay = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: hostRc2.json.rejoin_code, key: newFoxKey },
    });
    assert.equal(replay.status, 200);
    assert.equal(replay.dbCalls, 1);
    assert.equal(replay.json.seat, 1);
    assert.equal(replay.json.key, newFoxKey);

    // Same code with a different key is refused as already used
    const reuseDiffKey = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: hostRc2.json.rejoin_code, key: makeClientKey() },
    });
    assert.equal(reuseDiffKey.status, 409);
    assert.equal(reuseDiffKey.json.error, "rejoin_code_used");

    // Old Fox key immediately stops working
    const oldKeyRes = await h.callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(oldKeyRes.status, 401);
    assert.equal(oldKeyRes.json.error, "invalid_key");

    // Everybody sees when the rejoin code was used
    const afterUse = await h.callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.equal(typeof afterUse.json.players[0].rejoin.used_at, "number");

    // Expired rejoin code is refused with 410
    const crowRc = await h.callApi("POST", `/rooms/${code}/seats/3/rejoin-code`, {
      key: newFoxKey,
    });
    assert.equal(crowRc.status, 201);
    await h.rawDb
      .prepare("UPDATE rejoin_codes SET expires_at = ?1 WHERE room_code = ?2 AND seat = 3")
      .bind(Date.now() - 1000, code)
      .run();
    const expiredTry = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: crowRc.json.rejoin_code },
    });
    assert.equal(expiredTry.status, 410);
    assert.equal(expiredTry.json.error, "rejoin_code_expired");
  });

  it("prevents reading another player's sealed choice via rejoin while preserving the choice on turn close", async () => {
    const { code, players } = await h.createStartedRoom({ nicknames: ["fox", "owl"] });
    const [fox, owl] = players;

    // Owl seals a secret choice for Turn 1
    const subOwl = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: owl.key,
      body: { choice: { ambush: "hidden-creek-77" } },
    });
    assert.equal(subOwl.status, 200);

    // Owl can read their own choice with their original key
    const owlOwn = await h.callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.deepEqual(owlOwn.json.your_choice, { ambush: "hidden-creek-77" });
    const owlEtagBefore = owlOwn.headers.get("etag");

    // Host (Fox) makes a rejoin code for Owl and redeems it to try to peek!
    const rc = await h.callApi("POST", `/rooms/${code}/seats/2/rejoin-code`, {
      key: fox.key,
    });
    assert.equal(rc.status, 201);
    const hijacked = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: rc.json.rejoin_code },
    });
    assert.equal(hijacked.status, 200);
    const newOwlKey = hijacked.json.key;

    // With the new key, GET /rooms/:code MUST NOT reveal Owl's old-key sealed choice!
    const peekAttempt = await h.callApi("GET", `/rooms/${code}`, { key: newOwlKey });
    assert.equal(peekAttempt.status, 200);
    assert.equal(peekAttempt.json.your_choice, null);
    assert.equal(peekAttempt.json.your_choice_at, null);
    assert.equal(peekAttempt.json.players[1].answered, true);
    assert.equal(peekAttempt.text.includes("hidden-creek-77"), false);
    assert.notEqual(peekAttempt.headers.get("etag"), owlEtagBefore);

    // Yet Owl's old-key choice still counts when Fox answers and closes Turn 1!
    const subFox = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { ambush: "ridge-1" } },
    });
    assert.equal(subFox.status, 200);
    assert.equal(subFox.json.turn_closed, true);

    const turn1 = await h.callApi("GET", `/rooms/${code}/turns/1`, { key: fox.key });
    assert.equal(turn1.status, 200);
    assert.deepEqual(turn1.json.choices[1].choice, { ambush: "hidden-creek-77" });
  });
});
