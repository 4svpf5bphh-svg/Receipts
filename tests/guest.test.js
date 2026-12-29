import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { askCount, calls, keepsCount, top } from '../rules/guest.js';
import { book, boutOf } from '../rules/booker.js';
import { approach } from '../rules/approach.js';
import { receipt } from '../rules/state.js';
import { beat } from '../story/match.js';

function night(main) {
  const S = newGame({ seed: 8 });
  S.show = 21;
  if (main) S.champ = 'you';
  book(S);
  S.asks = approach(S, 'you');
  act(S, { do: 'in' });
  return S;
}
test('the guest wrestles first and can promise both sides', () => {
  const S = night(true), g = S.card.guest;
  assert.ok(boutOf(S, g.ref).pos < 4);
  for (const id of [top(S).a, top(S).b]) {
    for (let i = 0; i < 100 && !g.promises.includes(id); i++) askCount(S, id);
  }
  assert.equal(g.promises.length, 2);
  assert.ok(Math.abs(keepsCount(S, top(S).a) + keepsCount(S, top(S).b) - 1) < 0.001);
  S.stage = 'back';
  act(S, { do: 'bell' });
  assert.ok(S.results.some(r => [r.a, r.b].includes(g.ref)));
  assert.ok(g.side);
  assert.throws(() => askCount(S, g.side));
});
test('you can pass the shirt on, count straight or change the belt', () => {
  const S = night(false);
  assert.equal(S.asks.k, 'shirt');
  const other = act(structuredClone(S), { do: 'reply', v: 'no' });
  assert.notEqual(other.card.guest.ref, 'you');
  act(S, { do: 'reply', v: 'yes' });
  act(S, { do: 'ok' });
  act(S, { do: 'bell' });
  while (S.match.phase !== 'over') {
    const k = { plan: 'call', due: 'keep', one: 'work', two: 'spot', answer: 0, under: 'stay', cover: 'cover' }[S.match.phase];
    act(S, { do: ['stay', 'cover'].includes(k) ? 'last' : 'round', k });
  }
  act(S, { do: 'ok' });
  assert.equal(S.stage, 'shirt');
  const b = top(S);
  S.plans[b.lose] = 'job';
  const straight = act(structuredClone(S), { do: 'count', k: 'straight' });
  assert.equal(straight.champ, b.win);
  const words = q => q.card.guest.log.map(e => beat(q, e));
  const first = words(straight);
  for (const k of calls(S).slice(1)) {
    const winners = new Set();
    for (let rng = 0; rng < 35; rng++) {
      const q = act({ ...structuredClone(S), rng }, { do: 'count', k });
      const r = q.results.at(-1);
      assert.ok(receipt(q, r.cheated, 'you'));
      if (q.champ !== b.win) assert.equal(r.changedBy, 'you');
      winners.add(q.champ);
      const line = words(q);
      assert.match(line[1], /^One\. Two\./);
      if (k === 'slow') assert.equal(line[0], first[0]);
      assert.equal(line.filter(t => t.includes('Three.')).length, 1);
    }
    if (['slow', 'fast'].includes(k)) assert.equal(winners.size, 2);
  }
});

import { intervene, lean, officiate, pickSide } from '../rules/guest.js';
import { grudge, oweFavour } from '../rules/state.js';

test('a receipt and a favour move the same referee. A bad call has a price', () => {
  const S = night(true), g = S.card.guest, { a, b } = top(S);
  const was = lean(S, a);
  oweFavour(S, g.ref, a, 'stay');
  assert.ok(lean(S, a) > was);
  grudge(S, g.ref, a, 'lie');
  assert.ok(lean(S, a) < was);
  g.promises = [b];
  S.rng = 7;
  pickSide(S);
  assert.equal(g.side, b);
  const m = { title: true, log: [] };
  S.rng = 7;
  intervene(S, m, true);
  assert.equal(m.log[0].k, 'hair');
  assert.ok(receipt(S, a, g.ref));
  assert.equal(g.wrong, a);
});
test('the same cover and two counts precede a slow count or three. The guest can face court', () => {
  const S = night(true), b = top(S);
  S.match = { title: true, log: [{ k: 'three' }] };
  S.card.guest.side = b.lose;
  const counts = new Set(), hearings = new Set(), before = new Set();
  for (let i = 0; i < 50; i++) {
    const q = { ...structuredClone(S), rng: i }, g = q.card.guest;
    const r = { how: 'pin', winner: b.win };
    officiate(q, b, r);
    const words = q.match.log.map(e => beat(q, e)).join(' ');
    assert.match(words, /One\. Two\./);
    before.add(words.split('Two.')[0]);
    counts.add(q.match.log[1].k);
    hearings.add(q.charges.some(c => c.who === g.ref && c.k === 'count'));
    assert.ok(receipt(q, b.win, g.ref));
    if (r.winner === b.lose) assert.equal(r.changedBy, g.ref);
  }
  assert.equal(before.size, 1);
  assert.deepEqual(counts, new Set(['shoulder', 'third']));
  assert.equal(hearings.size, 2);
});
