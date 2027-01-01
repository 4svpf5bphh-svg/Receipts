import assert from 'node:assert/strict';
import test from 'node:test';
import { G, load, play as press, start } from '../solo/game.js';
import { record, years } from '../solo/years.js';
import { play } from '../tools/bots.js';

const key = 'receipts-belt-years', current = 'receipts-belt-1';
const store = {};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
test('one line on the phone, however often the last page opens. A new year leaves it alone', () => {
  let last;
  const S = play(7, 'casual', { shows: 24, each(q) {
    if (q.stage === 'accounts') last = structuredClone(q);
  } });
  G.S = last;
  assert.equal(years().length, 0);
  press({ do: 'ok' });
  record(load());
  record(load());
  const saved = years();
  assert.equal(saved.length, 1);
  const [r] = saved;
  assert.equal(r.winner, S.year.winner);
  assert.equal(r.mine, S.people.you.nights);
  assert.equal(r.offer, S.year.offer);
  assert.equal(r.burden, S.burden);
  assert.equal(r.best.stars, Math.max(...S.results.filter(q => [q.a, q.b].includes('you')).map(q => q.stars)));
  start({ seed: 8 });
  assert.deepEqual(years(), saved);
  const fresh = store[current];
  for (let i = 8; i < 50; i++) record({ ...S, first: i });
  assert.deepEqual(years().map(q => q.seed), Array.from({ length: 30 }, (_, i) => 49 - i));
  assert.equal(store[current], fresh);
});
test('a full or unreadable book doesn’t stop a game', () => {
  const S = play(5, 'idle', { shows: 24 });
  for (const broken of ['[', '{}', '[null]']) {
    store[key] = broken;
    assert.deepEqual(years(), []);
    record(S);
    assert.equal(store[key], broken);
  }
  globalThis.localStorage = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  record(S);
  assert.deepEqual(years(), []);
  start({ seed: 9 });
  assert.ok(press({ do: 'in' }));
});
