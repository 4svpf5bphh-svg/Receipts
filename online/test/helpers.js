import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPlatformProxy } from "wrangler";

import worker from "../src/worker.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ONLINE_DIR = path.resolve(__dirname, "..");
export const WRANGLER_CONFIG = path.join(ONLINE_DIR, "wrangler.toml");
export const MIGRATION_PATH = path.join(ONLINE_DIR, "migrations", "0001_init.sql");
export const TEST_PASSPHRASE = "test-cedar-passphrase-99";

export function splitSqlStatements(sql) {
  const withoutComments = sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  return withoutComments
    .split(";")
    .map((stmt) => stmt.trim())
    .filter(Boolean);
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function makeClientKey() {
  return randomBytes(32).toString("base64url");
}

export function createCountingDb(rawDb) {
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

export async function createTestHarness(envOverrides = {}) {
  const persistDir = fs.mkdtempSync(path.join(os.tmpdir(), "post-office-test-"));
  const proxy = await getPlatformProxy({
    configPath: WRANGLER_CONFIG,
    persist: { path: persistDir },
  });
  const rawDb = proxy.env.DB;
  const migrationSql = fs.readFileSync(MIGRATION_PATH, "utf8");
  const statements = splitSqlStatements(migrationSql).map((s) => rawDb.prepare(s));
  await rawDb.batch(statements);

  const counting = createCountingDb(rawDb);
  const baseEnv = {
    DB: counting.db,
    CREATE_PASSPHRASE: TEST_PASSPHRASE,
    ...envOverrides,
  };

  async function callApi(
    method,
    urlPath,
    { key, body, headers = {}, rawBody, env = baseEnv } = {}
  ) {
    const reqHeaders = new Headers(headers);
    if (key) reqHeaders.set("Authorization", `Bearer ${key}`);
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

  function rawFetch(method, urlPath, { key, body, headers = {}, env = baseEnv } = {}) {
    const reqHeaders = new Headers(headers);
    if (key) reqHeaders.set("Authorization", `Bearer ${key}`);
    let payload;
    if (body !== undefined) {
      if (!reqHeaders.has("Content-Type")) {
        reqHeaders.set("Content-Type", "application/json");
      }
      payload = JSON.stringify(body);
    }
    const request = new Request(`https://post-office.local${urlPath}`, {
      method,
      headers: reqHeaders,
      body: payload,
    });
    return worker.fetch(request, env);
  }

  async function createStartedRoom({ nicknames, maxPlayers = nicknames.length, ttl = 3600 }) {
    const created = await callApi("POST", "/rooms", {
      body: {
        passphrase: TEST_PASSPHRASE,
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

  async function dispose() {
    await proxy.dispose();
    fs.rmSync(persistDir, { recursive: true, force: true });
  }

  return { rawDb, env: baseEnv, counting, callApi, rawFetch, createStartedRoom, dispose };
}
