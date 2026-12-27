// What people say to each other, when it would be odd if they said it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { npcs } from '../rules/table.js';
import { debt, owe } from '../rules/state.js';
import { plea } from '../story/court.js';

test('nobody that you owe money to asks you for a loan', () => {
  let asked = 0;
  for (let seed = 1; seed <= 120; seed++)
    play(seed, seed % 2 ? 'casual' : 'climber', { shows: 12, each: (S) => {
      if (S.stage === 'back' && S.show === 3 && !S.money.length) owe(S, 'you', npcs(S)[seed % 6], 20);
      if (S.stage !== 'approach' || S.asks?.k !== 'loan' || S.said) return;
      asked++;
      assert.equal(debt(S, 'you', S.asks.who), 0);
    } });
  assert.ok(asked > 5);
});
test('your own complaint doesn’t say that you’ll like it', () => {
  for (const k of ['against', 'for', 'quiet']) {
    assert.ok(!plea({ by: 'you' }, k).join(' ').includes('{T}'));
    assert.ok(plea({ by: 'rev' }, k)[1]);
  }
});
