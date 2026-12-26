import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { createTestHarness } from "./helpers.js";

const ROLL_RE = /^[0-9a-f]{16}$/;

describe("sealed choices, own-choice visibility, ETags, and pre-close roll privacy", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("seals choices, returns caller's own choice with distinct ETags, and reveals roll only after close", async () => {
    const { code, players } = await h.createStartedRoom({
      nicknames: ["fox", "owl", "crow"],
    });
    const [fox, owl, crow] = players;

    const foxBefore = await h.callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(foxBefore.status, 200);
    assert.equal(foxBefore.dbCalls, 1);
    assert.equal(foxBefore.json.your_choice, null);
    assert.equal(foxBefore.json.your_choice_at, null);
    assert.equal("roll" in foxBefore.json, false);

    const owlBefore = await h.callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.notEqual(foxBefore.headers.get("etag"), owlBefore.headers.get("etag"));

    // Fox seals a choice for Turn 1
    const sub1 = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { secret_plan: "vault-north-991", weight: 7 } },
    });
    assert.equal(sub1.status, 200);
    assert.equal(sub1.dbCalls, 1);
    assert.equal(sub1.json.accepted, true);
    assert.equal(sub1.json.turn_closed, false);
    assert.equal(sub1.json.answered_count, 1);
    assert.equal("roll" in sub1.json, false);

    // Fox sees their own sealed choice & timestamp; ETag changed; 1 DB call
    const foxAfter = await h.callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.equal(foxAfter.status, 200);
    assert.equal(foxAfter.dbCalls, 1);
    assert.equal(foxAfter.rowsWritten, 0);
    assert.deepEqual(foxAfter.json.your_choice, { secret_plan: "vault-north-991", weight: 7 });
    assert.equal(typeof foxAfter.json.your_choice_at, "number");
    assert.notEqual(foxAfter.headers.get("etag"), foxBefore.headers.get("etag"));

    // Owl inspects room: sees only who answered, NEVER Fox's choice; distinct ETag
    const owlState = await h.callApi("GET", `/rooms/${code}`, { key: owl.key });
    assert.equal(owlState.status, 200);
    assert.equal(owlState.dbCalls, 1);
    assert.equal(owlState.rowsWritten, 0);
    assert.equal(owlState.json.your_choice, null);
    assert.equal(owlState.json.your_choice_at, null);
    assert.equal(owlState.text.includes("vault-north-991"), false);
    assert.notEqual(owlState.headers.get("etag"), foxAfter.headers.get("etag"));
    assert.deepEqual(
      owlState.json.players.map((p) => [p.seat, p.nickname, p.answered]),
      [
        [1, "fox", true],
        [2, "owl", false],
        [3, "crow", false],
      ]
    );

    // Neither Owl nor Fox can read Turn 1 before it closes, and no roll appears before close
    const listBefore = await h.callApi("GET", `/rooms/${code}/turns`, { key: owl.key });
    assert.equal(listBefore.status, 200);
    assert.equal(listBefore.dbCalls, 1);
    assert.equal(listBefore.rowsWritten, 0);
    assert.deepEqual(listBefore.json.turns, []);
    assert.equal(listBefore.text.includes("vault-north-991"), false);
    assert.equal(listBefore.text.includes('"roll"'), false);

    const peekOwl = await h.callApi("GET", `/rooms/${code}/turns/1`, { key: owl.key });
    assert.equal(peekOwl.status, 403);
    assert.equal(peekOwl.dbCalls, 1);
    assert.equal(peekOwl.rowsWritten, 0);
    assert.equal(peekOwl.json.error, "turn_sealed");
    assert.equal(peekOwl.text.includes("vault-north-991"), false);
    assert.equal("roll" in peekOwl.json, false);

    const peekFox = await h.callApi("GET", `/rooms/${code}/turns/1`, { key: fox.key });
    assert.equal(peekFox.status, 403);
    assert.equal(peekFox.json.error, "turn_sealed");
    assert.equal(peekFox.text.includes("vault-north-991"), false);

    // Fox edits their choice -> ETag changes again
    const sub1Edit = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: { secret_plan: "bridge-south-42", weight: 3 } },
    });
    assert.equal(sub1Edit.status, 200);
    assert.equal(sub1Edit.dbCalls, 1);
    const foxEdited = await h.callApi("GET", `/rooms/${code}`, { key: fox.key });
    assert.deepEqual(foxEdited.json.your_choice, { secret_plan: "bridge-south-42", weight: 3 });
    assert.notEqual(foxEdited.headers.get("etag"), foxAfter.headers.get("etag"));

    // Owl and Crow answer -> Turn 1 closes with fresh roll
    assert.equal(
      (
        await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
          key: owl.key,
          body: { choice: ["step", 2, false] },
        })
      ).status,
      200
    );
    const sub3 = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: crow.key,
      body: { choice: "pass" },
    });
    assert.equal(sub3.status, 200);
    assert.equal(sub3.dbCalls, 1);
    assert.equal(sub3.json.turn_closed, true);
    assert.equal(sub3.json.current_turn, 2);
    assert.equal("roll" in sub3.json, false);

    const turn1 = await h.callApi("GET", `/rooms/${code}/turns/1`, { key: owl.key });
    assert.equal(turn1.status, 200);
    assert.equal(turn1.dbCalls, 1);
    assert.equal(turn1.rowsWritten, 0);
    assert.match(turn1.headers.get("cache-control"), /immutable/);
    assert.equal(turn1.json.close_reason, "all_answered");
    assert.match(turn1.json.roll, ROLL_RE);
    assert.deepEqual(turn1.json.choices[0].choice, { secret_plan: "bridge-south-42", weight: 3 });
    assert.deepEqual(turn1.json.choices[1].choice, ["step", 2, false]);
    assert.equal(turn1.json.choices[2].choice, "pass");

    // No earlier response contained the roll
    const roll = turn1.json.roll;
    for (const prev of [foxBefore, owlBefore, sub1, foxAfter, owlState, listBefore, peekOwl, sub3]) {
      assert.equal(prev.text.includes(roll), false);
    }

    const remainingPending = await h.rawDb
      .prepare("SELECT COUNT(*) AS cnt FROM pending_choices WHERE room_code = ?1 AND turn = 1")
      .bind(code)
      .first();
    assert.equal(remainingPending.cnt, 0);
  });
});
