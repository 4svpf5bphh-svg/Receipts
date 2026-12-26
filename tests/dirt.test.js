import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { evidence, advantage, barred, handle, usePaper } from '../rules/dirt.js';
import { known } from '../rules/stir.js';
import { play } from '../tools/bots.js';
import { favour, heal, injure } from '../rules/state.js';

test('every paper has a subject and a source on the night it goes into the tin', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 10; seed++) play(seed, 'climber', { shows: 24, each(S) {
    const l = S.lot;
    if (S.stage !== 'town' || !l?.who) return;
    assert.ok(evidence(S).some(e => e.who === l.who && e.k === l.k && e.date === l.date));
    seen.add(l.k);
  } });
  assert.deepEqual([...seen].sort(), ['bill', 'letter', 'page', 'photo', 'report']);
});
test('the report buys an edge or a place, only until they heal', () => {
  const S = newGame({ seed: 1 });
  injure(S, 'rev', 'neck');
  handle(S, 'you', { k: 'report', who: 'rev', part: 'neck' });
  assert.ok(advantage(S, 'you', 'rev'));
  usePaper(S, 'you', 'rev', 'report');
  assert.ok(!advantage(S, 'you', 'rev') && barred(S, 'rev'));
  heal(S.people.rev, 3);
  assert.ok(!barred(S, 'rev'));
});
test('only the named wrestler answers for it. A page gives you the truth', () => {
  const S = newGame({ seed: 4 });
  act(S, { do: 'in' });
  handle(S, 'you', { k: 'photo', who: 'rev' });
  assert.throws(() => act(structuredClone(S), { do: 'talk', k: 'photo', who: 'vic' }));
  act(S, { do: 'talk', k: 'photo', who: 'rev' });
  assert.equal(favour(S, 'rev', 'you').why, 'photo');
  handle(S, 'you', { k: 'letter', who: 'ox' });
  const copy = structuredClone(S);
  usePaper(S, 'you', 'ox', 'letter');
  assert.ok(S.people.ox.office < copy.people.ox.office);
  usePaper(copy, 'you', 'ox', 'tell');
  assert.ok(favour(copy, 'ox', 'you'));
  handle(S, 'you', { k: 'page', who: 'vic', on: 'chip' });
  assert.ok(known(S, 'you', 'chip').fact);
});
