import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act, newGame } from '../rules/flow.js';
import { book } from '../rules/booker.js';
import { choices, routes } from '../rules/falls.js';
import { endings } from '../rules/endings.js';
import { beat } from '../story/match.js';
import { billing } from '../story/kinds.js';
import { result } from '../story/after.js';

function find(phase, ok = () => true) {
  for (let seed = 1; seed <= 150; seed++) {
    let found;
    play(seed, 'climber', { shows: 18, each(S) {
      if (!found && S.stage === 'match' && S.match.phase === phase && ok(S)) found = structuredClone(S);
    } });
    if (found) return found;
  }
  throw new Error('No match');
}
const round = (S, k) => {
  act(S, { do: 'round', k });
  if (S.stage === 'receipt') act(S, { do:'answer', k:S.returning.by === 'you' ? 'wait' : 'take' });
};
const counts = S => S.match.log.flatMap(e => beat(S, e).match(/\bThree\./g) || []).length;

test('three places in the market, three different prices, a counted pin in each', () => {
  const S = find('market');
  assert.equal(billing(S, 'you')[0], 'Falls count anywhere');
  const choices = routes(S, 'you');
  assert.equal(new Set(choices.map(o => o.who)).size, 3);
  assert.equal(new Set(choices.map(o => o.pop)).size, 3);
  for (const { k, who } of choices) {
    const q = structuredClone(S);
    q.receipts.push({ by: who, on: 'you' });
    q.people.you.body = 60;
    // This measures the route, without an old injury taking another ten off on the finish.
    q.people.you.lasting = {};
    const price = routes(q, 'you').find(o => o.k === k);
    round(q, k);
    assert.equal(q.people.you.body, 60 + price.body);
    assert.ok(q.match.log.some(e => e.k === 'tripme'));
    assert.ok(!endings(q).some(o => o.k === 'dq'));
    assert.throws(() => act(structuredClone(q), { do: 'last', k: 'dq' }), /finish/);
    act(q, { do: 'last', k: endings(q)[0].k });
    assert.equal(counts(q), 1);
    assert.match(result(q, q.match.res), /scales|ice|tea hatch/);
  }
});

test('the last champion goes down in two or three. Only the second pin changes the belt', () => {
  // Set up the promised handback before the card is made. A full year needn't
  // produce this particular pairing for the fall-by-fall test to run.
  let S;
  play(1, 'climber', { shows: 18, each(q) {
    if (q.show === 17 && q.stage === 'night' && q.night.step === 'scene') {
      for (const p of Object.values(q.people)) delete p.marks.summer;
      q.champ = 'apollo';
      q.people.you.marks.said = q.champ;
      delete q.people.you.report;
      q.people.you.body = q.people.apollo.body = 100;
    }
    if (!S && q.stage === 'match' && q.match.phase === 'firstFall') S = structuredClone(q);
  } });
  assert.equal(S.champ, 'apollo');
  assert.equal(S.match.x, 'apollo');
  assert.equal(billing(S, 'you')[0], 'Best of three falls');
  assert.throws(() => act(structuredClone(S), { do: 'last', k: 'cover' }), /finish/);
  assert.throws(() => act(structuredClone(S), { do: 'ok' }), /over/);
  for (const [a, b, n] of [['press', 'straight', 2], ['press', 'split', 3], ['save', 'long', 3]]) {
    const q = structuredClone(S);
    round(q, a);
    assert.equal(counts(q), 1);
    assert.ok(choices(q, 'you').includes(b));
    round(q, b);
    for (const k of ['work', 0, 'work']) {
      if (q.match.phase === 'answer' || typeof k === 'string') round(q, k);
    }
    assert.equal(q.champ, 'apollo');
    assert.equal(q.match.phase, 'cover');
    act(q, { do: 'last', k: 'cover' });
    assert.equal(counts(q), n);
    assert.equal(q.champ, 'you');
    assert.equal(q.match.res.pins.filter(id => id === 'you').length, 2);
  }
});

test('a fight from a fall down needs two pins, even if the booking said two straight', () => {
  // Book an ordinary defence explicitly. Apollo's last booking is always a loss.
  const S = newGame({ seed: 4 });
  S.show = 18;
  S.champ = 'you';
  S.people.vic.marks.said = S.champ;
  S.stage = 'back';
  const b = book(S).bouts.at(-1);
  Object.assign(b, { win: 'vic', lose: 'you' });
  S.plans.vic = 'job';
  act(S, { do: 'bell' });
  assert.equal(S.match.x, 'vic');
  assert.equal(S.match.phase, 'firstFall');
  round(S, 'save');
  round(S, 'straight');
  round(S, 'work');
  if (S.match.phase === 'answer') round(S, 0);
  round(S, 'work');
  assert.equal(S.match.phase, 'under');
  const scores = new Set();
  for (let i = 0; i < 120; i++) {
    const q = structuredClone(S);
    q.rng += i;
    act(q, { do: 'last', k: 'kick' });
    const r = q.match.res;
    assert.equal(counts(q), r.pins.length);
    assert.equal(r.pins.filter(id => id === r.winner).length, 2);
    scores.add(r.pins.length);
  }
  assert.deepEqual([...scores].sort(), [2, 3]);
});
