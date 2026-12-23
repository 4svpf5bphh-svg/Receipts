// The test that the whole step rests on. It takes about half a minute.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tally } from '../tools/seasons.js';

test('knowing who is who wins at least 6 points more often than being wrong about them', { timeout: 120000 }, () => {
  const a = tally('right about them', 50000, 51500), b = tally('wrong about them', 50000, 51500); assert.ok((a.wins - b.wins) / a.n >= .06, `${a.wins} against ${b.wins}`);
});
