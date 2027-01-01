// The six reasons: each has its own debt, something that it does for you, one warning, and then the thing itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/bots.js';
import { act, newGame } from '../rules/flow.js';
import { billOffers, DEBTS, doctorAt, has, lost, nightly, payBill, total } from '../rules/debts.js';
import { restGone } from '../rules/tours.js';
import { SHOWS, T } from '../rules/table.js';
import { GONE } from '../story/homes.js';
import { AWAY, cannot, FUNERAL, funeralSays, goneFrom, plan, threatSays } from '../story/debts.js';

const start = (burden, seed = 5) => newGame({ seed, burden, side: 'face', agenda: { k: 'stars' } });
// Skint, with the bill in front of you, and you say so.
function refuse(S, show = S.show) {
  S.show = show;
  S.said = null;
  S.people.you.cash = 0;
  S.stage = 'bill';
  S.bills = [{ who: 'burden', n: 60, due: show, i: 0 }];
  payBill(S, 'cannot', 'you');
  return S.said;
}
test('pills cost the most, being in love with the business costs the least, and they all cost something', () => {
  const l = Object.keys(DEBTS);
  assert.equal(l.length, 6);
  for (const t of [1, 2]) {
    assert.deepEqual([...l].sort((a, b) => total(b, t) - total(a, t))[0], 'pills');
    assert.deepEqual([...l].sort((a, b) => total(a, t) - total(b, t))[0], 'business');
  }
  for (const k of l) assert.ok(plan(k).every((t) => t.length <= 95), plan(k).join(' '));
});
test('one warning, and then it happens', () => {
  for (const k of Object.keys(DEBTS)) {
    const S = start(k), one = refuse(S);
    assert.equal(one.what, 'warn', k);
    assert.equal(S.bills.length, 1, 'you still owe it');
    assert.equal(S.bills[0].due, 3);
    assert.ok(k === 'business' || has(S, 'you', k), 'nothing’s gone yet');
    const two = refuse(S, 3);
    assert.equal(two.what, 'lost', k);
    for (const s of [one, two]) for (const t of threatSays(S, s)) assert.ok(t.length > 20 && t.length <= 260, t);
    if (k !== 'pills') assert.ok(lost(S, 'you', k) && !S.bills.length, k + ' is over');
  }
});
test('the hammer means that you miss a show, and a champion loses the belt', () => {
  const S = start('pills');
  refuse(S);
  S.champ = 'you';
  assert.match(cannot(S, billOffers(S, { who: 'burden', n: 60 }, 'you').at(-1)), /lose the belt/);
  refuse(S);
  assert.equal(S.people.you.out, 1);
  assert.ok(S.people.you.hurt.knees > 0);
  act(S, { do: 'ok' });
  S.people.you.cash = 60;
  let n = 0;
  while (S.stage !== 'missed' && n++ < 20) act(S, S.said || S.stage === 'eve' ? { do: 'ok' } : S.night.step === 'where' ? { do: 'sleep', k: 'car' } : S.night.step === 'ride' ? { do: 'ride', who: 'alone' } : S.night.step === 'scene' ? { do: 'scene', i: 0 } : { do: 'ok' });
  assert.equal(S.stage, 'missed');
  assert.notEqual(S.champ, 'you');
  // There’s something to do with the night, and then you’re back.
  const was = S.people.you.office;
  act(S, { do: 'pass', k: 'ring' });
  assert.equal(S.people.you.office, was + 7);
  act(S, { do: 'ok' });
  assert.equal(S.stage, 'after');
  assert.equal(S.people.you.out, 0);
});
test('when he dies, it’s for the year, and you can’t be in two places', () => {
  for (const go of [true, false]) {
    const S = start('parents');
    refuse(S);
    refuse(S);
    assert.equal(S.people.you.terms.funeral, 1);
    act(S, { do: 'ok' });
    assert.equal(S.stage, 'funeral');
    act(S, { do: go ? 'go' : 'stay' });
    assert.equal(S.people.you.out, go ? 1 : 0);
    act(S, { do: 'ok' });
    assert.equal(S.stage, 'night');
    assert.ok(lost(S, 'you', 'parents'));
  }
  const S = start('parents');
  refuse(S);
  refuse(S, 6);
  assert.ok(!S.people.you.terms.funeral, 'there’s no show to miss after the last night of a tour');
  for (const t of [FUNERAL.h, FUNERAL.t, ...FUNERAL.go, ...FUNERAL.stay, ...funeralSays('go'), ...funeralSays('stay'), ...Object.values(AWAY).flat().filter(Boolean), ...Object.values(GONE).flat(), goneFrom('home'), goneFrom('school')]) assert.ok(t && t.length <= 260, t);
});
test('what each one does for you stops when it’s gone', () => {
  for (const k of ['family', 'drink']) {
    const S = start(k), was = nightly(S, 'you');
    refuse(S);
    refuse(S);
    const now = nightly(S, 'you');
    assert.ok(now.body < was.body || now.burn > was.burn, k);
  }
  assert.ok(doctorAt(start('pills'), 'you') < T.doctor && doctorAt(start('ex'), 'you') === T.doctor);
  for (const [k, r] of [['family', 'home'], ['business', 'school']]) {
    const S = start(k);
    assert.ok(!restGone(S, 'you', r));
    refuse(S);
    refuse(S);
    assert.ok(restGone(S, 'you', r));
  }
});
test('you can only pay part of it once, and a year that’s already started keeps its old debts', () => {
  const S = start('family');
  S.people.you.cash = 30;
  S.bills = [{ who: 'burden', n: 60, due: 1, i: 0 }];
  payBill(S, 'part', 'you');
  assert.ok(!billOffers(S, { ...S.bills[0] }, 'you').some((o) => o.k === 'part'));
  const old = start('pills');
  delete old.people.you.terms;
  for (let i = 0; i < 3; i++) assert.equal(refuse(old).what, 0);
  assert.equal(old.people.you.out, 0);
  assert.equal(doctorAt(old, 'you'), T.doctor);
});
test('somebody who never pays gets to the end of the year, whatever the reason', () => {
  for (const burden of Object.keys(DEBTS)) {
    let seen = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const S = play(seed, 'casual', { burden, shows: SHOWS.length, wont: 1, reload: 1 });
      seen += S.log.filter((e) => e.k === 'threat').length;
    }
    assert.ok(seen > 0 || burden === 'business', burden + ' never happened');
  }
});
