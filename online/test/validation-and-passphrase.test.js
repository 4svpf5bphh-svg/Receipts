import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { TEST_PASSPHRASE, createTestHarness } from "./helpers.js";

describe("create passphrase, non-finite numbers, nicknames, and input limits", () => {
  let h;

  before(async () => {
    h = await createTestHarness();
  });

  after(async () => {
    if (h) await h.dispose();
  });

  it("gates room creation with CREATE_PASSPHRASE using 0 DB calls on failure while join stays open", async () => {
    const noSetting = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox" },
      env: { DB: h.env.DB },
    });
    assert.equal(noSetting.status, 503);
    assert.equal(noSetting.json.error, "room_creation_disabled");
    assert.equal(noSetting.dbCalls, 0);

    const noPhrase = await h.callApi("POST", "/rooms", {
      body: { nickname: "fox" },
    });
    assert.equal(noPhrase.status, 401);
    assert.equal(noPhrase.json.error, "missing_passphrase");
    assert.equal(noPhrase.dbCalls, 0);

    const wrongPhrase = await h.callApi("POST", "/rooms", {
      body: { passphrase: "wrong-passphrase-value", nickname: "fox" },
    });
    assert.equal(wrongPhrase.status, 401);
    assert.equal(wrongPhrase.json.error, "invalid_passphrase");
    assert.equal(wrongPhrase.dbCalls, 0);

    const ok = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox", max_players: 2 },
    });
    assert.equal(ok.status, 201);
    const joined = await h.callApi("POST", `/rooms/${ok.json.code}/join`, {
      body: { nickname: "owl" },
    });
    assert.equal(joined.status, 201);
  });

  it("refuses 1e999 at any depth and invisible/bidi nicknames while allowing accents and emoji", async () => {
    const { code, players } = await h.createStartedRoom({ nicknames: ["fox", "owl"] });
    const [fox] = players;

    for (const rawJson of [
      '{"choice":1e999}',
      '{"choice":-1e999}',
      '{"choice":{"items":[1,1e999,3]}}',
      '{"choice":{"outer":[{"inner":-1e999}]}}',
    ]) {
      const res = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
        key: fox.key,
        headers: { "Content-Type": "application/json" },
        rawBody: rawJson,
      });
      assert.equal(res.status, 400, `${rawJson} must return 400`);
      assert.equal(res.json.error, "invalid_choice");
      assert.equal(res.dbCalls, 0);
    }

    for (const badNick of [
      "",
      "   ",
      "a".repeat(25),
      "bad\nname",
      "bad\u0000name",
      "f\u200Box",
      "f\u200Cox",
      "f\u200Dox",
      "\u202Efox",
      "\u2066fox\u2069",
      "fox\u200E",
      "fox\u200F",
      "\u061Cfox",
      "\uFEFFfox",
      "fox\u00AD",
      "\u2800",
      "\u3164",
      "fox\u00A0",
      "\uFE0F",
      "\u0301",
      123,
      null,
    ]) {
      const res = await h.callApi("POST", "/rooms", {
        body: { passphrase: TEST_PASSPHRASE, nickname: badNick },
      });
      assert.equal(res.status, 400, `nickname ${JSON.stringify(badNick)} must fail`);
      assert.equal(res.json.error, "invalid_nickname");
      assert.equal(res.dbCalls, 0);
    }

    for (const goodNick of [
      "Renée",
      "José",
      "naïve",
      "Łukasz",
      "cafe\u0301",
      "fox 🦊",
      "🧑‍🚀 crew",
      "👩🏽‍💻",
      "❤️‍🔥",
      "🏴‍☠️",
    ]) {
      const res = await h.callApi("POST", "/rooms", {
        body: { passphrase: TEST_PASSPHRASE, nickname: goodNick },
      });
      assert.equal(res.status, 201, `nickname ${goodNick} should be accepted`);
    }
  });

  it("enforces size, depth, query, method, and format limits with 0 DB calls", async () => {
    const { code, players } = await h.createStartedRoom({ nicknames: ["fox", "owl"] });
    const [fox] = players;

    for (const badCode of ["ABC", "ABCDEFG", "000000", "OOOOOO", "111111", "BAD!@#"]) {
      const res = await h.callApi("GET", `/rooms/${badCode}`, { key: fox.key });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }
    for (const badMax of [0, 1, 7, 2.5, "3", null]) {
      const res = await h.callApi("POST", "/rooms", {
        body: { passphrase: TEST_PASSPHRASE, nickname: "fox", max_players: badMax },
      });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }
    for (const badTtl of [0, -10, 2592001, 1.5, "60"]) {
      const res = await h.callApi("POST", "/rooms", {
        body: { passphrase: TEST_PASSPHRASE, nickname: "fox", turn_ttl_seconds: badTtl },
      });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    const extraField = await h.callApi("POST", "/rooms", {
      body: { passphrase: TEST_PASSPHRASE, nickname: "fox", admin: true },
    });
    assert.equal(extraField.status, 400);
    assert.equal(extraField.json.error, "unknown_field");
    assert.equal(extraField.dbCalls, 0);

    const wrongCt = await h.callApi("POST", "/rooms", {
      headers: { "Content-Type": "text/plain" },
      rawBody: '{"nickname":"fox"}',
    });
    assert.equal(wrongCt.status, 415);
    assert.equal(wrongCt.dbCalls, 0);

    const brokenJson = await h.callApi("POST", "/rooms", {
      headers: { "Content-Type": "application/json" },
      rawBody: "{not json",
    });
    assert.equal(brokenJson.status, 400);
    assert.equal(brokenJson.dbCalls, 0);

    const arrayBody = await h.callApi("POST", "/rooms", {
      headers: { "Content-Type": "application/json" },
      rawBody: '["fox"]',
    });
    assert.equal(arrayBody.status, 400);
    assert.equal(arrayBody.dbCalls, 0);

    const hugeBody = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "x".repeat(9000) },
    });
    assert.equal(hugeBody.status, 413);
    assert.equal(hugeBody.dbCalls, 0);

    const hugeChoice = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: "x".repeat(4200) },
    });
    assert.equal(hugeChoice.status, 413);
    assert.equal(hugeChoice.json.error, "choice_too_large");
    assert.equal(hugeChoice.dbCalls, 0);

    let deep = "leaf";
    for (let i = 0; i < 10; i += 1) deep = { nested: deep };
    const deepChoice = await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, {
      key: fox.key,
      body: { choice: deep },
    });
    assert.equal(deepChoice.status, 400);
    assert.equal(deepChoice.json.error, "choice_too_deep");
    assert.equal(deepChoice.dbCalls, 0);

    assert.equal(
      (await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, { key: fox.key, body: { choice: null } }))
        .status,
      400
    );
    assert.equal(
      (await h.callApi("PUT", `/rooms/${code}/turns/1/choice`, { key: fox.key, body: {} })).status,
      400
    );

    for (const badTurn of ["0", "-1", "abc", "1001"]) {
      const res = await h.callApi("PUT", `/rooms/${code}/turns/${badTurn}/choice`, {
        key: fox.key,
        body: { choice: 1 },
      });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    const futureTurn = await h.callApi("PUT", `/rooms/${code}/turns/2/choice`, {
      key: fox.key,
      body: { choice: 1 },
    });
    assert.equal(futureTurn.status, 409);
    assert.equal(futureTurn.json.error, "turn_not_open");
    assert.equal(futureTurn.dbCalls, 1);

    for (const qs of ["?after=-1", "?limit=0", "?limit=101", "?unknown=1"]) {
      const res = await h.callApi("GET", `/rooms/${code}/turns${qs}`, { key: fox.key });
      assert.equal(res.status, 400);
      assert.equal(res.dbCalls, 0);
    }

    assert.equal((await h.callApi("GET", `/${"a".repeat(140)}`)).status, 414);
    const badMethod = await h.callApi("DELETE", "/rooms");
    assert.equal(badMethod.status, 405);
    assert.match(badMethod.headers.get("allow"), /POST/);
    assert.equal(badMethod.dbCalls, 0);
  });
});
