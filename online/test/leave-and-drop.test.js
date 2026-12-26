import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { TEST_PASSPHRASE, createTestHarness, sleep } from "./helpers.js";

describe("leaving, dropping, dynamic host transfer, and rejoin return", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("frees lobby seat and nickname on leave/drop, blocks host leaving lobby, and assigns lowest free seat safely", async () => {
    const created = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox", max_players: 4 },
    });
    const code = created.json.code;
    const foxKey = created.json.key;

    const p2 = await h.callApi("POST", `/rooms/${code}/join`, { body: { nickname: "owl" } });
    const p3 = await h.callApi("POST", `/rooms/${code}/join`, { body: { nickname: "crow" } });
    assert.equal(p2.json.seat, 2);
    assert.equal(p3.json.seat, 3);

    // Host cannot leave in lobby
    const hostLeave = await h.callApi("POST", `/rooms/${code}/leave`, { key: foxKey });
    assert.equal(hostLeave.status, 409);
    assert.equal(hostLeave.json.error, "host_cannot_leave_lobby");

    // Seat 2 leaves in lobby -> frees seat 2 and nickname "owl"
    const owlLeave = await h.callApi("POST", `/rooms/${code}/leave`, { key: p2.json.key });
    assert.equal(owlLeave.status, 200);
    assert.equal(owlLeave.dbCalls, 1);
    assert.equal(owlLeave.json.left_seat, 2);
    assert.equal(owlLeave.json.player_count, 2);

    // Host drops seat 3 in lobby -> frees seat 3 and nickname "crow"
    const dropCrow = await h.callApi("POST", `/rooms/${code}/seats/3/drop`, { key: foxKey });
    assert.equal(dropCrow.status, 200);
    assert.equal(dropCrow.dbCalls, 1);
    assert.equal(dropCrow.json.dropped_seat, 3);
    assert.equal(dropCrow.json.player_count, 1);

    // Re-join seat 2 and seat 3 concurrently (reusing freed nicknames "owl" and "crow") -> unique lowest seats 2 & 3
    const [jA, jB] = await Promise.all([
      h.rawFetch("POST", `/rooms/${code}/join`, { body: { nickname: "owl" } }),
      h.rawFetch("POST", `/rooms/${code}/join`, { body: { nickname: "crow" } }),
    ]);
    assert.equal(jA.status, 201);
    assert.equal(jB.status, 201);
    const [bodyA, bodyB] = await Promise.all([jA.json(), jB.json()]);
    assert.deepEqual([bodyA.seat, bodyB.seat].sort(), [2, 3]);

    // Race on final open seat (seat 4)
    const [lastA, lastB] = await Promise.all([
      h.rawFetch("POST", `/rooms/${code}/join`, { body: { nickname: "hare" } }),
      h.rawFetch("POST", `/rooms/${code}/join`, { body: { nickname: "lynx" } }),
    ]);
    assert.deepEqual([lastA.status, lastB.status].sort(), [201, 409]);
  });

  it("transfers host to next seat when host leaves, discards open choice, marks out in closed turns, and finishes when empty", async () => {
    const { code, players } = await h.createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
    });
    const [fox, owl, crow] = players;

    // Fox seals a choice on Turn 1, then leaves -> choice discarded, seat 2 (owl) becomes host
    await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "discard-me" },
    });
    const foxLeft = await h.callApi("POST", `/rooms/${code}/leave`, { key: fox.key });
    assert.equal(foxLeft.status, 200);
    assert.equal(foxLeft.dbCalls, 1);
    assert.equal(foxLeft.json.host_seat, 2);
    assert.equal(foxLeft.json.turn_closed, false);

    // Out seat cannot answer
    const outSubmit = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "ghost" },
    });
    assert.equal(outSubmit.status, 403);
    assert.equal(outSubmit.json.error, "seat_out");

    // Owl (now host!) can issue a rejoin code for Crow (seat 3) and drop Crow
    const rcForCrow = await h.callApi("POST", `/rooms/${code}/seats/3/rejoin-code`, {
      key: owl.key,
    });
    assert.equal(rcForCrow.status, 201);
    assert.equal(rcForCrow.json.issued_by_seat, 2);

    // Owl and Crow answer -> Turn 1 closes without waiting for Fox, showing Fox as "out" (not "missed")
    await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: owl.key,
      body: { choice: "owl-t1" },
    });
    const crowAns = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: crow.key,
      body: { choice: "crow-t1" },
    });
    assert.equal(crowAns.json.turn_closed, true);

    const turn1 = await h.callApi("GET", `/rooms/${code}/turns/1`, { key: owl.key });
    assert.equal(turn1.json.choices[0].status, "out");
    assert.equal(turn1.json.choices[0].choice, null);
    assert.equal(turn1.json.choices[0].submitted_at, null);
    assert.equal(turn1.json.choices[1].choice, "owl-t1");
    assert.equal(turn1.json.choices[2].choice, "crow-t1");

    // Owl (new host) brings Fox back via rejoin code -> Fox is waited for again on Turn 2
    const rcForFox = await h.callApi("POST", `/rooms/${code}/seats/1/rejoin-code`, {
      key: owl.key,
    });
    assert.equal(rcForFox.status, 201);
    const foxBack = await h.callApi("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: rcForFox.json.rejoin_code },
    });
    assert.equal(foxBack.status, 200);
    assert.equal(foxBack.json.host_seat, 1);

    // Owl and Crow answer Turn 2 -> still waiting for Fox!
    await h.callApi("PUT", `/rooms/${code}/turns/2/choice`, { key: owl.key, body: { choice: 2 } });
    const crowT2 = await h.callApi("PUT", `/rooms/${code}/turns/2/choice`, {
      key: crow.key,
      body: { choice: 3 },
    });
    assert.equal(crowT2.json.turn_closed, false);

    // Fox answers Turn 2 -> now Turn 2 closes with all 3 answered
    const foxT2 = await h.callApi("PUT", `/rooms/${code}/turns/2/choice`, {
      key: foxBack.json.key,
      body: { choice: 1 },
    });
    assert.equal(foxT2.json.turn_closed, true);

    // All remaining players leave -> room becomes finished
    await h.callApi("POST", `/rooms/${code}/leave`, { key: foxBack.json.key });
    await h.callApi("POST", `/rooms/${code}/leave`, { key: owl.key });
    const lastLeave = await h.callApi("POST", `/rooms/${code}/leave`, { key: crow.key });
    assert.equal(lastLeave.status, 200);
    assert.equal(lastLeave.json.status, "finished");
    assert.equal(lastLeave.json.active_player_count, 0);
  });

  it("lets any active player drop a seat (including host) after 2 missed turns in a row", async () => {
    const { code, players } = await h.createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
      ttl: 1,
    });
    const [fox, owl, crow] = players;

    // Non-host cannot drop host before 2 missed turns
    const tooEarly = await h.callApi("POST", `/rooms/${code}/seats/1/drop`, { key: owl.key });
    assert.equal(tooEarly.status, 403);
    assert.equal(tooEarly.json.error, "drop_not_allowed");

    // Turn 1: Owl & Crow answer; Fox misses
    await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, { key: owl.key, body: { choice: 1 } });
    await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, { key: crow.key, body: { choice: 1 } });
    await sleep(1150);

    // Still only 1 missed turn after Turn 1 closes -> cannot drop Fox yet
    const afterOne = await h.callApi("POST", `/rooms/${code}/seats/1/drop`, { key: owl.key });
    assert.equal(afterOne.status, 403);
    assert.equal(afterOne.json.error, "drop_not_allowed");

    // Turn 2: Owl & Crow answer; Fox misses a 2nd turn in a row
    await h.callApi("PUT", `/rooms/${code}/turns/2/choice`, { key: owl.key, body: { choice: 2 } });
    await h.callApi("PUT", `/rooms/${code}/turns/2/choice`, { key: crow.key, body: { choice: 2 } });
    await sleep(1150);

    // Owl drops Fox directly (lazy-closes Turn 2 -> streak hits 2 -> drops Fox in 1 DB call!)
    const droppedHost = await h.callApi("POST", `/rooms/${code}/seats/1/drop`, { key: owl.key });
    assert.equal(droppedHost.status, 200);
    assert.equal(droppedHost.dbCalls, 1);
    assert.equal(droppedHost.json.dropped_seat, 1);
    assert.equal(droppedHost.json.host_seat, 2);
    assert.equal(droppedHost.json.players[0].status, "out");
  });

  it("closes turn exactly once when dropping the last waiting seat races with their answer", async () => {
    for (let round = 0; round < 4; round += 1) {
      const { code, players } = await h.createStartedRoom({ nicknames: ["fox", "owl"] });
      const [fox, owl] = players;

      // Fox already answered Turn 1; only waiting on Owl
      await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
        key: fox.key,
        body: { choice: "fox-ready" },
      });

      const [dropRes, ansRes] = await Promise.all([
        h.rawFetch("POST", `/rooms/${code}/seats/2/drop`, { key: fox.key }),
        h.rawFetch("PUT", `/rooms/${code}/turns/1/choice`, {
          key: owl.key,
          body: { choice: "owl-race" },
        }),
      ]);

      assert.equal(dropRes.status, 200);
      const dropJson = await dropRes.json();
      const ansJson = await ansRes.json();

      // Turn 1 must close exactly once across the two racing calls
      const closedCount =
        Number(Boolean(dropJson.turn_closed)) +
        Number(ansRes.status === 200 && Boolean(ansJson.turn_closed));
      assert.equal(closedCount, 1);

      const turns = await h.callApi("GET", `/rooms/${code}/turns`, { key: fox.key });
      assert.equal(turns.json.turns.length, 1);
      assert.equal(turns.json.current_turn, 2);
      assert.match(turns.json.turns[0].roll, /^[0-9a-f]{16}$/);

      if (dropJson.turn_closed) {
        assert.equal(ansRes.status, 403);
        assert.equal(ansJson.error, "seat_out");
        assert.equal(turns.json.turns[0].choices[1].status, "out");
      } else {
        assert.equal(ansRes.status, 200);
        assert.equal(turns.json.turns[0].choices[1].status, "answered");
        assert.equal(turns.json.turns[0].choices[1].choice, "owl-race");
      }
    }
  });
});
