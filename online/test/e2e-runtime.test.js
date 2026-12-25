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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("end-to-end workerd runtime + wrangler local D1", () => {
  let persistDir;
  let workerHandle;

  async function req(method, urlPath, { key, body } = {}) {
    const headers = {};
    if (key) headers.Authorization = `Bearer ${key}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const res = await workerHandle.fetch(`http://local.test${urlPath}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    return {
      status: res.status,
      text,
      json: text ? JSON.parse(text) : null,
    };
  }

  before(async () => {
    persistDir = fs.mkdtempSync(path.join(os.tmpdir(), "post-office-e2e-"));

    // Apply D1 SQL migration via Wrangler's local migration runner (no account needed).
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
      dev: {
        persist: persistDir,
        server: { port: 0 },
        logLevel: "none",
      },
    });
  });

  after(async () => {
    if (workerHandle) {
      await workerHandle.dispose();
    }
    if (persistDir) {
      fs.rmSync(persistDir, { recursive: true, force: true });
    }
  });

  it("runs inside real workerd with concurrent answers, sealed choices, wrong key, and late answer", async () => {
    const health = await req("GET", "/health");
    assert.equal(health.status, 200);
    assert.deepEqual(health.json, { ok: true });

    // Create 2-player room with 1-second turn timer
    const created = await req("POST", "/rooms", {
      body: { nickname: "fox", max_players: 2, turn_ttl_seconds: 1 },
    });
    assert.equal(created.status, 201);
    const code = created.json.code;
    const foxKey = created.json.key;

    const joined = await req("POST", `/rooms/${code}/join`, {
      body: { nickname: "owl" },
    });
    assert.equal(joined.status, 201);
    const owlKey = joined.json.key;
    assert.equal(joined.json.status, "active");
    assert.equal(joined.json.turn, 1);

    // Wrong key is refused
    const badKey = randomBytes(32).toString("base64url");
    const unauth = await req("GET", `/rooms/${code}`, { key: badKey });
    assert.equal(unauth.status, 401);

    // Turn 1: two players answer at once inside real workerd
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

    // Turn 2: Fox submits a sealed choice; Owl tries to read it before Turn 2 closes
    const subT2 = await req("PUT", `/rooms/${code}/turns/2/choice`, {
      key: foxKey,
      body: { choice: { secret: "ember-7" } },
    });
    assert.equal(subT2.status, 200);
    assert.equal(subT2.json.turn_closed, false);

    const peek = await req("GET", `/rooms/${code}/turns/2`, { key: owlKey });
    assert.equal(peek.status, 403);
    assert.equal(peek.json.error, "turn_sealed");
    assert.equal(peek.text.includes("ember-7"), false);

    // Wait past Turn 2's 1-second deadline; Owl sends a late answer
    await sleep(1150);
    const late = await req("PUT", `/rooms/${code}/turns/2/choice`, {
      key: owlKey,
      body: { choice: { secret: "too-late" } },
    });
    assert.equal(late.status, 409);
    assert.equal(late.json.error, "turn_closed");

    // Fetch all closed turns in order: Turn 1 (all_answered) and Turn 2 (deadline, Owl missed)
    const history = await req("GET", `/rooms/${code}/turns`, { key: owlKey });
    assert.equal(history.status, 200);
    assert.deepEqual(
      history.json.turns.map((t) => [t.turn, t.close_reason]),
      [
        [1, "all_answered"],
        [2, "deadline"],
      ]
    );
    assert.deepEqual(history.json.turns[0].choices[0].choice, { move: "north" });
    assert.deepEqual(history.json.turns[0].choices[1].choice, { move: "west" });
    assert.deepEqual(history.json.turns[1].choices[0].choice, { secret: "ember-7" });
    assert.equal(history.json.turns[1].choices[1].status, "missed");
    assert.equal(history.json.turns[1].choices[1].choice, null);
  });
});
