import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVES } from '../rules/moves.js';
import { MOMENTS } from '../rules/moments.js';
import { THEIR_FIN } from '../story/ring.js';
import { LANDS, THEIRS, crowd, landing } from '../screens/bumps.js';

test('every move, and everybody’s finisher, has been given a sound or left quiet on purpose', () => {
  assert.deepEqual(Object.keys(LANDS).sort(), Object.keys(MOVES).sort());
  assert.deepEqual(Object.keys(THEIRS).sort(), Object.keys(THEIR_FIN).sort());
});
test('what a finisher sounds like goes by the move, and by what they’ve learnt', () => {
  const S = { match: { x: 'ox' }, people: { ox: {} } };
  assert.equal(landing(S, { k: 'theirfin' }), 'heavy');
  S.people.ox.fin = 'cradle';
  assert.equal(landing(S, { k: 'theirfin' }), null);
  assert.equal(landing(S, { k: 'myfin', id: 'splash' }), 'dive');
  assert.equal(landing(S, { k: 'move', id: 'headlock' }), null);
  for (const id in MOMENTS) MOMENTS[id].a.forEach((_, i) => assert.notEqual(landing(S, { k: 'answer', id, i }), undefined));
});
test('a real punch is only heard for real, and only dirty moves are booed', () => {
  for (const kinds of [LANDS, THEIRS]) assert.ok(!Object.values(kinds).flat(3).includes('shot'));
  for (const k of ['stiff', 'paidBack', 'fight']) assert.equal(landing({ people: {} }, { k }), 'shot');
  for (const id in MOVES) assert.equal(crowd({ k: 'move', id }), MOVES[id].style === 'dirty' ? 'boo' : null);
  assert.equal(crowd({ k: 'move', id: 'headlock', v: 'liked' }), 'roar');
});
