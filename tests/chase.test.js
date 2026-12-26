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
