// The battle royal: friends leave you alone, grudges come for you, and whoever's left gets the champion next.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act } from '../rules/flow.js';
import { danger, royalChoices } from '../rules/royal.js';
import { grudge } from '../rules/state.js';
import { royalBeats, royalResult } from '../story/royal.js';

const at = (kind, ok, from = 1) => {
  for (let seed = from; seed < from + 200; seed++) {
    let got;
    play(seed, kind, { shows: 8, each: (S) => { if (!got && S.stage === 'royal' && !S.royal.done && ok(S)) got = structuredClone({ ...S, trail: null }); } });
    if (got) return got;
  }
  throw new Error('Never happened');
};
test('it’s once, on the first night of spring, and the winner gets the champion at the next show', () => {
  let shots = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const S = play(seed, ['casual', 'climber', 'random', 'idle'][seed % 4], { shows: 12 }), won = S.log.filter((e) => e.k === 'royal');
    assert.equal(won.length, 1);
    assert.equal(won[0].show, 7);
    assert.ok(royalResult(S, 7) && !royalResult(S, 8));
    const top = S.results.find((r) => r.show === 8 && r.title);
    shots += [top.a, top.b].includes(won[0].who);
  }
  assert.ok(shots >= 36, shots + ' of 40');
});
test('a champion watches it, and everybody else is in it', () => {
  const W = at('climber', (S) => S.royal.watching), S = at('casual', (q) => !q.royal.watching);
  assert.equal(W.champ, 'you');
  assert.ok(!W.royal.in.includes('you') && royalChoices(W, 'you').some((o) => o.k === 'sit'));
  assert.ok(S.royal.in.includes('you') && !S.royal.in.includes(S.champ));
});
test('a receipt makes it more dangerous, and a friend makes it less', () => {
  const S = at('casual', (q) => !q.royal.watching && q.royal.pick !== 'you');
  S.receipts = [];
  for (const o of Object.keys(S.like)) if (o !== 'you') S.like[o].you = 0;
  const was = danger(S, 'you'), x = S.royal.in.find((o) => o !== 'you');
  grudge(S, x, 'you', 'told');
  assert.ok(danger(S, 'you') > was);
  const foe = danger(S, 'you');
  S.royal.ally = S.royal.in.find((o) => o !== 'you' && o !== x);
  assert.ok(danger(S, 'you') < foe);
});
test('throwing out whoever you were standing with is a receipt', () => {
  const S = at('casual', (q) => q.royal.ally && q.royal.round === 2), x = S.royal.ally;
  S.receipts = [];
  act(S, { do: 'do', k: 'turn' });
  // Unless they got you back before the end of it.
  assert.ok(S.receipts.some((r) => r.by === x && r.on === 'you' && r.why === 'royal') || S.royal.log.some((e) => e.k === 'paid' && e.who === x));
  assert.ok(royalBeats(S).length);
});
test('nobody’s in it twice, and it always ends with one', () => {
  for (let seed = 1; seed <= 60; seed++) play(seed, 'random', { shows: 8, each: (S) => {
    if (S.stage !== 'royal') return;
    const R = S.royal, all = [...R.in, ...R.out.map((o) => o.who)];
    assert.equal(new Set(all).size, all.length);
    if (R.done) assert.deepEqual(R.in, [R.winner]);
  } });
});
