import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newGame } from '../rules/flow.js';
import { book, boutOf } from '../rules/booker.js';
import { noDQ, endings } from '../rules/match.js';
import { holds, refusal } from '../rules/quit.js';
import { grudge, receipt } from '../rules/state.js';
import { mend } from '../rules/mend.js';
import { beat } from '../story/match.js';

function start(win = false) {
  const S = newGame({ seed: 19 });
  S.show = 20;
  S.champ = 'you';
  book(S);
  const b = boutOf(S, 'you');
  [b.win, b.lose] = win ? [b.a, b.b] : [b.b, b.a];
  grudge(S, b.b, b.a, 'turn');
  act(S, { do: 'in' });
  act(S, { do: 'bell' });
  return S;
}
const round = (S, k) => act(S, { do: 'round', k });
const read = S => S.match.log.map(e => beat(S, e));
function ask(win) {
  const S = start(win);
  round(S, 'endure');
  if (S.stage === 'receipt') act(S, { do: 'answer', k: 'take' });
  round(S, 'turn');
  return S;
}
test('Dot asks at Dry Fork. The microphone is the same whatever follows', () => {
  const S = ask(false);
  assert.ok(noDQ(S) && S.card.scout && S.card.ref === 'dot');
  assert.deepEqual(holds(S), ['say', 'silent', 'force']);
  assert.deepEqual(endings(S), []);
  assert.throws(() => round(S, 'cover'));
  assert.throws(() => act(S, { do: 'last', k: 'stay' }));
  const a = round(structuredClone(S), 'say'), b = round(structuredClone(S), 'silent');
  assert.deepEqual(read(a).slice(0, -1), read(b).slice(0, -1));
  assert.match(read(a).at(-2), /Do you quit/);
  assert.match(read(a).at(-1), /I quit/);
  assert.ok(a.people.you.over < b.people.you.over && a.people.you.body > b.people.you.body);
  assert.ok(b.people.you.word > a.people.you.word && a.people.you.office > b.people.you.office);
  for (const q of [a, b]) {
    assert.equal(q.champ, S.match.x);
    assert.ok(!q.match.res.shooter && !q.receipts.length);
    assert.doesNotMatch(read(q).join(' '), /Three\.|pinning/);
  }
  const outcomes = new Set();
  for (let i = 1; i <= 100; i++) {
    const q = round({ ...structuredClone(S), rng: i }, 'force');
    outcomes.add(q.champ);
    assert.equal(q.match.res.shooter, 'you');
    assert.ok(receipt(q, q.match.x, 'you'));
    if (q.champ === 'you') assert.equal(receipt(q, q.match.x, 'you').why, 'quit');
  }
  assert.equal(outcomes.size, 2);
});
test('a refusal gives a second choice. Only the hold earns a receipt', () => {
  const S = ask(true);
  assert.ok(refusal(S) > 0);
  const seen = new Map();
  for (let i = 1; i <= 20; i++) {
    const q = round({ ...structuredClone(S), rng: i }, 'ask');
    seen.set(q.match.phase, q);
  }
  const q = seen.get('refused');
  assert.deepEqual(read(q).slice(0, -1), read(seen.get('over')).slice(0, -1));
  const a = round(structuredClone(q), 'hurt'), b = round(q, 'stop');
  assert.ok(a.match.res.stars > b.match.res.stars);
  assert.ok(receipt(a, a.match.x, 'you') && !receipt(b, b.match.x, 'you'));
  assert.ok(a.champ === 'you' && b.champ === 'you');
});
test('two receipts come first. Only an old match in progress stays in the yard', () => {
  const S = newGame({ seed: 9 });
  S.show = 20;
  grudge(S, 'you', 'chip', 'shoot');
  grudge(S, 'chip', 'you', 'shoot');
  book(S);
  assert.equal(boutOf(S, 'you').b, 'chip');
  S.card.mine = 'barn';
  assert.equal(mend(structuredClone(S)).card.mine, 'quit');
  act(S, { do: 'in' });
  act(S, { do: 'bell' });
  assert.equal(mend(S).card.mine, 'barn');
});
