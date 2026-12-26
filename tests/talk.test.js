// What people say to each other, when it would be odd if they said it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { npcs } from '../rules/table.js';
import { debt, owe } from '../rules/state.js';
import { plea } from '../story/court.js';
import { outcome } from '../story/talk.js';

test('nobody that you owe money to asks you for a loan', () => {
  let asked = 0;
  for (let seed = 1; seed <= 60; seed++)
    play(seed, seed % 2 ? 'casual' : 'climber', { shows: 12, each: (S) => {
      if (S.stage === 'back' && S.show === 3 && !S.money.length) owe(S, 'you', npcs(S)[seed % 6], 20);
      if (S.asks?.k !== 'loan' || S.said) return;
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
test('you never tell the booker the same thing twice running', () => {
  let S;
  play(3, 'casual', { shows: 3, each: (q) => { if (!S && q.stage === 'back' && !q.said) S = structuredClone(q); } });
  const said = new Set();
  for (let i = 0; i < 6; i++) {
    S.time = 2;
    act(S, { do: 'talk', who: 'silk', k: 'bury' });
    said.add(outcome(S, S.said)[0]);
    act(S, { do: 'ok' });
  }
  assert.equal(said.size, 6);
});
