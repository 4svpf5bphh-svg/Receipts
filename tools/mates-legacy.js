// Replay the original sheets and compare the old tour and each seat's view at every turn.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hexRoll } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';

const [base, ...flags] = process.argv.slice(2);
const setupRules = flags.includes('--rules2') ? { rules: 2 } : {};
if (!base) throw new Error('Usage: node tools/mates-legacy.js BASE');
const dir = mkdtempSync(join(process.cwd(), '.check-'));
const fromBase = path => import(pathToFileURL(join(dir, 'mates', path)).href);

try {
  const archive = execFileSync('git', ['archive', base, 'package.json', 'mates', 'rules', 'seats', 'story'], { maxBuffer: 16 * 1024 * 1024 });
  assert.equal(spawnSync('tar', ['-x', '-C', dir], { input: archive }).status, 0);
  const [legacy, legacyView, bots] = await Promise.all(['tour.js', 'view.js', 'bots.js'].map(fromBase));
  for (const count of [2, 3, 4]) {
    for (let trial = 0; trial < 100; trial++) {
      const setup = { ...setupRules, seed: hexRoll('legacy', count, trial), players: Array.from({ length: count }, () => ({ bot: true })) };
      let original = legacy.begin(setup);
      let replay = begin(setup);
      while (!original.done) {
        const label = `${count} players, tour ${trial}, turn ${original.turn}`;
        assert.deepEqual(replay, original, label);
        const fill = original.visit === 1 ? bots.fillVisit1 : bots.fillVisit2;
        const sheets = Object.fromEntries(original.humans.map((seat, index) => {
          const oldView = legacyView.view(original, seat);
          assert.deepEqual(view(replay, seat), oldView, `${label}, ${seat}`);
          const absent = (trial + index * 3) % 19 === original.turn;
          return [seat, absent ? null : fill(oldView, 'mate', { sort: original.people[seat].sort })];
        }));
        const roll = hexRoll(setup.seed, original.turn);
        original = legacy.close(original, sheets, roll);
        replay = close(replay, sheets, roll);
      }
      assert.deepEqual(replay, original, 'Finished tour');
      for (const seat of original.humans) assert.deepEqual(view(replay, seat), legacyView.view(original, seat), 'Finished view');
    }
    console.log(`100 legacy tours with ${count} players matched BASE at every turn`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
