import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { unstable_startWorker } from "wrangler";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ONLINE_DIR = path.resolve(__dirname, "..");
const WRANGLER_CONFIG = path.join(ONLINE_DIR, "wrangler.toml");
const E2E_PASSPHRASE = "workerd-local-passphrase-77";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("end-to-end workerd runtime + wrangler local D1", () => {
  let persistDir;
  let workerHandle;

  async function req(method, urlPath, { key, body, rawBody } = {}) {
    const headers = {};
    if (key) headers.Authorization = `Bearer ${key}`;
    if (body !== undefined || rawBody !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    const res = await workerHandle.fetch(`http://local.test${urlPath}`, {
      method,
      headers,
      body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    return {
      status: res.status,
      headers: res.headers,
      text,
      json: text ? JSON.parse(text) : null,
    };
  }

  before(async () => {
    persistDir = fs.mkdtempSync(path.join(os.tmpdir(), "post-office-e2e-"));

    const wranglerBin = path.join(ONLINE_DIR, "node_modules", ".bin", "wrangler");
    execFileSync(
      wranglerBin,
      [
        "d1",
        "migrations",
        "apply",
        "post-office-local",
        "--local",
        "--persist-to",
        persistDir,
      ],
      { cwd: ONLINE_DIR, stdio: "pipe" }
    );

    workerHandle = await unstable_startWorker({
      config: WRANGLER_CONFIG,
      bindings: {
        CREATE_PASSPHRASE: { type: "plain_text", value: E2E_PASSPHRASE },
      },
      dev: {
        persist: persistDir,
        server: { port: 0 },
        logLevel: "none",
      },
    });
  });

  after(async () => {
    if (workerHandle) await workerHandle.dispose();
    if (persistDir) fs.rmSync(persistDir, { recursive: true, force: true });
  });

  it("runs inside real workerd with passphrase, rolls, client keys, rejoin anti-peek, drop, and late answer", async () => {
    const health = await req("GET", "/health");
    assert.equal(health.status, 200);
    assert.deepEqual(health.json, { ok: true });

    // Wrong passphrase refused
    const badCreate = await req("POST", "/rooms", {
      body: { passphrase: "wrong", nickname: "fox", max_players: 2 },
    });
    assert.equal(badCreate.status, 401);

    // Create 2-player room with 1-second turn timer
    const created = await req("POST", "/rooms", {
      body: { passphrase: E2E_PASSPHRASE, nickname: "fox 🦊", max_players: 2, turn_ttl_seconds: 1 },
    });
    assert.equal(created.status, 201);
    const code = created.json.code;
    const foxKey = created.json.key;

    // Join with phone-made key and replay join safely
    const owlKey = randomBytes(32).toString("base64url");
    const joined = await req("POST", `/rooms/${code}/join`, {
      body: { nickname: "owl", key: owlKey },
    });
    assert.equal(joined.status, 201);
    assert.equal(joined.json.status, "active");
    const joinReplay = await req("POST", `/rooms/${code}/join`, {
      body: { nickname: "owl", key: owlKey },
    });
    assert.equal(joinReplay.status, 200);
    assert.equal(joinReplay.json.seat, 2);

    // Wrong key refused
    const unauth = await req("GET", `/rooms/${code}`, {
      key: randomBytes(32).toString("base64url"),
    });
    assert.equal(unauth.status, 401);

    // Non-finite number refused
    const infRes = await req("PUT", `/rooms/${code}/turns/1/choice`, {
      key: foxKey,
      rawBody: '{"choice":{"a":[1e999]}}',
    });
    assert.equal(infRes.status, 400);
    assert.equal(infRes.json.error, "invalid_choice");

    // Turn 1: two players answer at once inside real workerd -> agree on one roll
    const [r1, r2] = await Promise.all([
      req("PUT", `/rooms/${code}/turns/1/choice`, {
        key: foxKey,
        body: { choice: { move: "north" } },
      }),
      req("PUT", `/rooms/${code}/turns/1/choice`, {
        key: owlKey,
        body: { choice: { move: "west" } },
      }),
    ]);
    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(Number(r1.json.turn_closed) + Number(r2.json.turn_closed), 1);

    // Turn 2: Fox seals a choice; sees own choice; Owl cannot peek; rejoin cannot peek
    const subT2 = await req("PUT", `/rooms/${code}/turns/2/choice`, {
      key: foxKey,
      body: { choice: { secret: "ember-7" } },
    });
    assert.equal(subT2.status, 200);
    const foxState = await req("GET", `/rooms/${code}`, { key: foxKey });
    assert.deepEqual(foxState.json.your_choice, { secret: "ember-7" });

    const peek = await req("GET", `/rooms/${code}/turns/2`, { key: owlKey });
    assert.equal(peek.status, 403);
    assert.equal(peek.text.includes("ember-7"), false);

    // Owl creates a rejoin code for Fox (host), redeems it -> cannot read Fox's old-key choice
    const rc = await req("POST", `/rooms/${code}/seats/1/rejoin-code`, { key: owlKey });
    assert.equal(rc.status, 201);
    const newFoxKey = randomBytes(32).toString("base64url");
    const rej = await req("POST", `/rooms/${code}/rejoin`, {
      body: { rejoin_code: rc.json.rejoin_code, key: newFoxKey },
    });
    assert.equal(rej.status, 200);
    const afterRejoin = await req("GET", `/rooms/${code}`, { key: newFoxKey });
    assert.equal(afterRejoin.json.your_choice, null);
    assert.equal(afterRejoin.text.includes("ember-7"), false);

    // Wait past Turn 2 deadline; Owl sends late answer
    await sleep(1150);
    const late = await req("PUT", `/rooms/${code}/turns/2/choice`, {
      key: owlKey,
      body: { choice: { secret: "too-late" } },
    });
    assert.equal(late.status, 409);
    assert.equal(late.json.error, "turn_closed");

    // Fetch all closed turns in order with rolls
    const history = await req("GET", `/rooms/${code}/turns`, { key: owlKey });
    assert.equal(history.status, 200);
    assert.equal(history.json.turns.length, 2);
    assert.match(history.json.turns[0].roll, /^[0-9a-f]{16}$/);
    assert.match(history.json.turns[1].roll, /^[0-9a-f]{16}$/);
    assert.notEqual(history.json.turns[0].roll, history.json.turns[1].roll);
    assert.deepEqual(history.json.turns[1].choices[0].choice, { secret: "ember-7" });
    assert.equal(history.json.turns[1].choices[1].status, "missed");
  });
});
