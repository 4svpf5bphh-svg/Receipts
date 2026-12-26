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

import { book } from '../rules/booker.js';
import { notes } from '../rules/year.js';
import { rest, restOff } from '../rules/tours.js';
test('the two nearest challengers get the champion at Kettle Point', () => {
  const S = newGame({ seed: 5 });
  S.show = 23;
  S.champ = 'you';
  S.people.you.nights = 6;
  S.people.rev.nights = 5;
  S.people.ox.nights = 4;
  const b = book(S).bouts.at(-1);
  assert.deepEqual([b.a, b.b, b.third], ['you', 'rev', 'ox']);
});
test('old results say who crossed the booker, including the guest', () => {
  const S = newGame({ seed: 2 });
  S.results.push({ show: 18, shooter: 'you' });
  assert.ok(notes(S, 'you').tests[2]);
  S.results.push({ show: 19, shooter: 'you' }, { show: 21, changedBy: 'ox' });
  for (const id of ['you', 'ox']) assert.ok(!notes(S, id).tests[2]);
});
test('training for love of the business costs nothing until the school shuts its door', () => {
  const S = newGame({ seed: 4, burden: 'business' });
  S.show = 7;
  S.people.you.cash = 0;
  assert.ok(!restOff(S, 'you', 'school'));
  rest(S, 'you', 'school');
  assert.ok(S.people.you.moves.includes('hook'));
  S.show = 19;
  S.people.you.terms.lost = 13;
  assert.ok(restOff(S, 'you', 'school'));
});
