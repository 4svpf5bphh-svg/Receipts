// Open rules-three saves made at BASE and use their original sheets and rolls.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { localTour } from '../mates/save.js';
import { hexRoll } from '../mates/table.js';
import { close } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { aimResults } from '../story/mates/aims.js';
import { friendAudit } from '../story/mates/friends.js';

const [base, count = '100'] = process.argv.slice(2);
assert.ok(base, 'Usage: node tools/mates-aims-legacy.js BASE [tours per size]');
const dir = mkdtempSync(join(process.cwd(), '.check-'));
const old = path => import(pathToFileURL(join(dir, 'mates', path)));

function open(setup, tour, closed) {
  const screen = { page: tour.done ? 'ending' : 'first' };
  const draft = { visit: 1, things: [] };
  const saved = JSON.stringify({ v: 1, setup, tour, closed, screen, draft });
  const local = localTour({ getItem: () => saved });
  assert.deepEqual(local.current.screen, screen);
  assert.equal(local.current.view.done, tour.done);
  return JSON.parse(saved).tour;
}

function gameState({ end, ...state }) {
  if (!end) return state;
  // These fields only describe the already settled tour.
  const { friendAudit, aims, ...outcome } = end;
  const ticks = Object.fromEntries(Object.entries(aims).map(([id, { chance, quiet, ...aim }]) => [id, aim]));
  return { ...state, end: { ...outcome, aims: ticks } };
}

try {
  const archive = execFileSync('git', ['archive', base, 'package.json', 'mates', 'rules', 'seats', 'story'], { maxBuffer: 16 * 1024 * 1024 });
  assert.equal(spawnSync('tar', ['-x', '-C', dir], { input: archive }).status, 0);
  const [legacy, projection, bots] = await Promise.all(['tour.js', 'view.js', 'bots.js'].map(old));
  for (const size of [2, 3, 4]) {
    for (let i = 0; i < Number(count); i++) {
      const setup = { rules: 3, seed: hexRoll('old aims', size, i), players: Array.from({ length: size }, () => ({ bot: true })) };
      const closed = [];
      let original = legacy.begin(setup);
      let replay;
      while (!original.done) {
        if (original.turn === 7) {
          original = JSON.parse(JSON.stringify(original));
          replay = open(setup, original, closed);
        }
        const fill = original.visit === 1 ? bots.fillVisit1 : bots.fillVisit2;
        const sheets = Object.fromEntries(original.humans.map(id => [
          id, fill(projection.view(original, id), 'mate', { sort: original.people[id].sort })
        ]));
        const { turn } = original;
        const roll = hexRoll(setup.seed, turn);
        closed.push({ turn, roll, choices: original.humans.map((id, seat) => ({ id, seat: seat + 1, choice: sheets[id] })) });
        original = legacy.close(original, sheets, roll);
        if (replay) {
          replay = close(replay, sheets, roll);
          assert.deepEqual(gameState(replay), gameState(original), `${size} players, tour ${i}, turn ${turn}`);
        }
      }
      const finished = view(open(setup, original, closed), 'p1');
      assert.equal(aimResults(finished).length, size);
      assert.ok(finished.end.friendAudit.every(({ who }) => ['dutch', 'silk'].includes(who)));
      assert.ok(friendAudit(finished).length <= finished.end.friendAudit.length);
    }
    console.log(`${count} rules-three saves at ${size} players opened at halfway and at the end. Same sheets, rolls and results.`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
