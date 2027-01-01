import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../rules/flow.js';
import { book, boutOf } from '../rules/booker.js';
import { posterNotes } from '../story/poster.js';
import { pursuit, wall } from '../story/race.js';
import { lineSays } from '../story/eve.js';
import { play } from '../tools/bots.js';

test('four notes at most, with the line visible outside the main event', () => {
  for (const seed of [1, 3, 6]) play(seed, 'climber', { shows: 24, each(S) {
    if (S.stage !== 'town') return;
    const { tags } = posterNotes(S);
    assert.ok(tags.length <= 4);
    assert.doesNotMatch(JSON.stringify(tags), /undefined|NaN/);
    if (!boutOf(S,'you').title && S.champ !== 'you') assert.ok(tags.some(([t]) => t.includes('in line')));
  } });
});
test('low Office beats a favourable return claim near the bottom, even after Office changes', () => {
  const S = newGame({seed:4});
  S.show = 5;
  Object.assign(S.people.you, { office:0, over:25 });
  S.people.you.marks.rematch = 6;
  book(S);
  S.people.you.office = 100;
  assert.match(lineSays(S), /Office/);
});
test('only Vic can catch nine and must hold all six. The record is strictly over twelve', () => {
  const S = newGame({seed:4});
  S.people.you.nights = 9;
  S.people.vic.nights = 3;
  assert.match(pursuit(S,6),/Only Vic.*6 of the last 6.*1969/);
  assert.match(wall(12,'you'),/drew level/);
  assert.match(wall(13,'you'),/You set/);
});
