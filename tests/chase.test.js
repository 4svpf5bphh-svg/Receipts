import assert from 'node:assert/strict';
import test from 'node:test';
import { newGame } from '../rules/flow.js';
import { standing } from '../rules/booker.js';

test('the same record gets the same place in every tour', () => {
  const S = newGame({ seed: 11 });
  for (const show of [2, 9, 15, 21]) {
    S.show = show;
    for (const id of [...Object.keys(S.people), 'matron', 'apollo']) {
      S.people[id] = structuredClone(S.people.you);
      assert.equal(standing(S, id), standing(S, 'you'));
    }
  }
});

import { chasing, collect, field, stale } from '../rules/chase.js';
import { grudge } from '../rules/state.js';
import { CHASE } from '../rules/table.js';

test('the room pursues a sole leader and one receipt is enough', () => {
  const S = newGame({ seed: 12 });
  S.show = 21;
  S.people.vic.nights = 6;
  S.people.ox.nights = 4;
  field(S);
  assert.ok(chasing(S, 'ox', 'vic'));
  assert.ok(!chasing(S, 'silk', 'vic'));
  assert.equal(S.race.hot[0], 'ox');
  S.run = 3;
  assert.equal(stale(S), CHASE.stale * 3);
  grudge(S, 'ox', 'vic', 'shoot');
  grudge(S, 'vic', 'ox', 'shoot');
  const b = { a: 'vic', b: 'ox' };
  assert.ok(collect(S, b));
  assert.ok(!collect(S, b));
  assert.equal(S.receipts.length, 1);
});
