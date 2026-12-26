import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { createTestHarness, sleep } from "./helpers.js";

const ROLL_RE = /^[0-9a-f]{16}$/;

describe("concurrency, single-roll agreement, deadlines, and paginated history", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("races 2 and 6 players answering at once and edit-vs-close, agreeing on one roll", async () => {
    const r2 = await h.createStartedRoom({ nicknames: ["fox", "owl"] });
    const [resA, resB] = await Promise.all([
      h.rawFetch("PUT", `/rooms/${r2.code}/turns/1/choice`, {
        key: r2.players[0].key,
        body: { choice: { pick: "north", value: 1 } },
      }),
      h.rawFetch("PUT", `/rooms/${r2.code}/turns/1/choice`, {
        key: r2.players[1].key,
        body: { choice: { pick: "south", value: 2 } },
      }),
    ]);
    assert.equal(resA.status, 200);
    assert.equal(resB.status, 200);
    const [bA, bB] = await Promise.all([resA.json(), resB.json()]);
    assert.equal(Number(bA.turn_closed) + Number(bB.turn_closed), 1);

    const state2 = await h.callApi("GET", `/rooms/${r2.code}`, { key: r2.players[0].key });
    assert.equal(state2.json.turn, 2);
    assert.equal(state2.json.closed_turns_count, 1);

    const t1Fox = await h.callApi("GET", `/rooms/${r2.code}/turns/1`, { key: r2.players[0].key });
    const t1Owl = await h.callApi("GET", `/rooms/${r2.code}/turns/1`, { key: r2.players[1].key });
    assert.match(t1Fox.json.roll, ROLL_RE);
    assert.equal(t1Fox.json.roll, t1Owl.json.roll);
    assert.deepEqual(t1Fox.json.choices[0].choice, { pick: "north", value: 1 });
    assert.deepEqual(t1Fox.json.choices[1].choice, { pick: "south", value: 2 });

    // 6 players answering at once
    const r6 = await h.createStartedRoom({
      nicknames: ["fox", "owl", "crow", "hare", "lynx", "wren"],
    });
    const subs = await Promise.all(
      r6.players.map((p) =>
        h.rawFetch("PUT", `/rooms/${r6.code}/turns/1/choice`, {
          key: p.key,
          body: { choice: { seat_pick: p.seat } },
        })
      )
    );
    const payloads = await Promise.all(subs.map((r) => r.json()));
    for (const r of subs) assert.equal(r.status, 200);
    assert.equal(payloads.filter((p) => p.turn_closed).length, 1);

    const reads = await Promise.all(
      r6.players.map((p) => h.callApi("GET", `/rooms/${r6.code}/turns/1`, { key: p.key }))
    );
    const rolls6 = new Set(reads.map((r) => r.json.roll));
    assert.equal(rolls6.size, 1);
    assert.match([...rolls6][0], ROLL_RE);
    assert.deepEqual(
      reads[0].json.choices.map((c) => [c.seat, c.choice.seat_pick]),
      [
        [1, 1],
        [2, 2],
        [3, 3],
        [4, 4],
        [5, 5],
        [6, 6],
      ]
    );

    // Edit-vs-final-submit race
    const rRace = await h.createStartedRoom({ nicknames: ["fox", "owl"] });
    await h.callApi("PUT", `/rooms/${rRace.code}/turns/1/choice`, {
      key: rRace.players[0].key,
      body: { choice: "initial" },
    });
    const [editRes, closeRes] = await Promise.all([
      h.rawFetch("PUT", `/rooms/${rRace.code}/turns/1/choice`, {
        key: rRace.players[0].key,
        body: { choice: "updated" },
      }),
      h.rawFetch("PUT", `/rooms/${rRace.code}/turns/1/choice`, {
        key: rRace.players[1].key,
        body: { choice: "closing" },
      }),
    ]);
    assert.equal(closeRes.status, 200);
    assert.ok(editRes.status === 200 || editRes.status === 409);
    const raceT1 = await h.callApi("GET", `/rooms/${rRace.code}/turns/1`, {
      key: rRace.players[0].key,
    });
    assert.equal(raceT1.json.choices[0].choice, editRes.status === 200 ? "updated" : "initial");
    assert.equal(raceT1.json.choices[1].choice, "closing");

    const afterRace = await h.callApi("GET", `/rooms/${rRace.code}`, { key: rRace.players[0].key });
    assert.equal(afterRace.json.turn, 2);
    assert.deepEqual(afterRace.json.players.map((p) => p.answered), [false, false]);
  });

  it("refuses late answers, agrees on one roll across racing deadline closes, and closes only one turn after long idle", async () => {
    const { code, players } = await h.createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
      ttl: 1,
    });
    const [fox, owl, crow] = players;

    await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { action: "dig" } },
    });
    await sleep(1150);

    // 6 concurrent requests race to close expired Turn 1 (including a late answer)
    const [late, r1, r2, r3, r4, r5] = await Promise.all([
      h.rawFetch("PUT", `/rooms/${code}/turns/1/choice`, {
        key: owl.key,
        body: { choice: { action: "too-late" } },
      }),
      h.rawFetch("GET", `/rooms/${code}/turns/1`, { key: fox.key }),
      h.rawFetch("GET", `/rooms/${code}/turns/1`, { key: owl.key }),
      h.rawFetch("GET", `/rooms/${code}/turns/1`, { key: crow.key }),
      h.rawFetch("GET", `/rooms/${code}/turns`, { key: fox.key }),
      h.rawFetch("GET", `/rooms/${code}`, { key: crow.key }),
    ]);
    assert.equal(late.status, 409);
    assert.equal((await late.json()).error, "turn_closed");
    const [j1, j2, j3, j4, j5] = await Promise.all([
      r1.json(),
      r2.json(),
      r3.json(),
      r4.json(),
      r5.json(),
    ]);
    assert.match(j1.roll, ROLL_RE);
    assert.equal(j2.roll, j1.roll);
    assert.equal(j3.roll, j1.roll);
    assert.equal(j4.turns[0].roll, j1.roll);
    assert.equal(j5.turn, 2);
    assert.equal(j1.close_reason, "deadline");
    assert.equal(j1.choices[0].status, "answered");
    assert.equal(j1.choices[1].status, "missed");
    assert.equal(j1.choices[1].choice, null);
    assert.equal(j1.choices[2].status, "missed");

    // Wait several deadlines without checking -> only ONE turn closes when next read
    await sleep(2300);
    const afterWait = await h.callApi("GET", `/rooms/${code}/turns`, { key: crow.key });
    assert.equal(afterWait.dbCalls, 2);
    assert.equal(afterWait.json.current_turn, 3);
    assert.equal(afterWait.json.turns.length, 2);
    assert.notEqual(afterWait.json.turns[1].roll, afterWait.json.turns[0].roll);

    // Lazy close also works via GET /rooms/:code and GET /rooms/:code/turns/:turn
    await sleep(1150);
    const stateT4 = await h.callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(stateT4.dbCalls, 2);
    assert.equal(stateT4.json.turn, 4);

    await sleep(1150);
    const t4 = await h.callApi("GET", `/rooms/${code}/turns/4`, { key: owl.key });
    assert.equal(t4.dbCalls, 2);
    assert.equal(t4.json.turn, 4);
    assert.equal(t4.json.close_reason, "deadline");
  });

  it("lets a returning player fetch closed turns in order with pagination and ETag 304", async () => {
    const { code, players } = await h.createStartedRoom({ nicknames: ["fox", "owl", "crow"] });
    const [fox, owl, crow] = players;

    for (let t = 1; t <= 4; t += 1) {
      for (const p of players) {
        const res = await h.callApi("PUT", `/rooms/${code}/turns/${t}/choice`, {
          key: p.key,
          body: { choice: { t, by: p.nickname } },
        });
        assert.equal(res.status, 200);
      }
    }

    const page1 = await h.callApi("GET", `/rooms/${code}/turns?after=0&limit=2`, { key: crow.key });
    assert.equal(page1.dbCalls, 1);
    assert.deepEqual(page1.json.turns.map((t) => t.turn), [1, 2]);
    assert.equal(page1.json.has_more, true);

    const page2 = await h.callApi("GET", `/rooms/${code}/turns?after=2&limit=2`, { key: crow.key });
    assert.deepEqual(page2.json.turns.map((t) => t.turn), [3, 4]);
    assert.equal(page2.json.has_more, false);

    const all = await h.callApi("GET", `/rooms/${code}/turns`, { key: crow.key });
    assert.deepEqual(all.json.turns.map((t) => t.turn), [1, 2, 3, 4]);
    const turnsEtag = all.headers.get("etag");
    assert.equal(
      (
        await h.callApi("GET", `/rooms/${code}/turns`, {
          key: crow.key,
          headers: { "If-None-Match": turnsEtag },
        })
      ).status,
      304
    );

    // Submitting a choice on open Turn 5 does NOT churn GET /turns ETag
    await h.callApi("PUT", `/rooms/${code}/turns/5/choice`, {
      key: fox.key,
      body: { choice: "turn5-fox" },
    });
    assert.equal(
      (
        await h.callApi("GET", `/rooms/${code}/turns`, {
          key: crow.key,
          headers: { "If-None-Match": turnsEtag },
        })
      ).status,
      304
    );

    // Room status ETag returns 304 when unchanged, 200 after another answer
    const room1 = await h.callApi("GET", `/rooms/${code}`, { key: crow.key });
    const roomEtag = room1.headers.get("etag");
    assert.equal(
      (
        await h.callApi("GET", `/rooms/${code}`, {
          key: crow.key,
          headers: { "If-None-Match": roomEtag },
        })
      ).status,
      304
    );
    await h.callApi("PUT", `/rooms/${code}/turns/5/choice`, {
      key: owl.key,
      body: { choice: "turn5-owl" },
    });
    const roomChanged = await h.callApi("GET", `/rooms/${code}`, {
      key: crow.key,
      headers: { "If-None-Match": roomEtag },
    });
    assert.equal(roomChanged.status, 200);
    assert.notEqual(roomChanged.headers.get("etag"), roomEtag);

    // Individual closed turn ETag returns 304
    const t1 = await h.callApi("GET", `/rooms/${code}/turns/1`, { key: crow.key });
    assert.equal(
      (
        await h.callApi("GET", `/rooms/${code}/turns/1`, {
          key: crow.key,
          headers: { "If-None-Match": t1.headers.get("etag") },
        })
      ).status,
      304
    );
  });
});
