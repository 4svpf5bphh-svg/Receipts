import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { beltEnvelope, beltOffice, beltOwed, beltPenalty, beltRecovery, openMissingBelt } from '../rules/bag.js';
import { PLUS } from '../rules/plus.js';
import { mend } from '../rules/mend.js';
import { OFFICE, T } from '../rules/table.js';
import { beltWageLines, holdResult, holdWords, missingWords, missingLabel } from '../story/bag.js';
import { bagArt } from '../screens/art.js';

function champion(office = 50, seed = 1) {
  const S = newGame({ seed });
  S.show = 4;
  S.stage = 'back';
  S.champ = 'you';
  S.wonAt = 2;
  S.card.bouts = [{ a: 'you', b: 'colt', win: 'colt', lose: 'you', title: true }];
  S.plus.belts = { you: { owed: 40 } };
  S.people.you.office = office;
  return S;
}

test('booker offers give the real odds and cost one thing once', () => {
  for (const office of [0, 44, 100]) {
    const S = champion(office), time = S.time;
    const [ask, keep] = beltOffice(S, 'you');
    assert.equal(ask.p, 25 + office / 2);
    assert.equal(keep.p, 65 + Math.trunc((office - 50) / 3));
    const rng = S.rng;
    act(S, { do: 'booker', k: keep.k });
    assert.equal(S.plus.page.p, keep.p);
    assert.equal(S.time, time - 1);
    act(S, { do: 'plus', k: 'give' });
    assert.equal(beltOwed(S, 'you'), 40);
    assert.equal(S.rng, rng);
    assert.ok(!beltOffice(S, 'you').some(o => o.k === keep.k));
  }
  const S = champion();
  S.card.bouts[0].contract = true;
  assert.deepEqual(beltOffice(S, 'you').map(o => o.k), ['beltMoney']);
  S.champ = 'colt';
  assert.deepEqual(beltOffice(S, 'you').map(o => o.k), ['beltMoney']);
});

test('settlement rounds up and unpaid money expires at midnight', () => {
  const S = champion(0), w = { champ: T.champ }, start = S.people.you.cash;
  S.plus.belts.you.owed = 41;
  S.show = 24;
  beltEnvelope(S, 'you', w);
  assert.equal(w.beltSettle, 21);
  assert.equal(w.beltLost, 20);
  assert.equal(w.champ, T.champ);
  assert.equal(S.people.you.cash, start + 21);
  assert.equal(beltOwed(S, 'you'), 0);
});

test('the clawback and Office shortfall never exceed what is in the envelope', () => {
  const S = champion(0);
  S.plus.belts.you.paid = { show: S.show, n: 40 };
  const r = { title: true, booked: 'colt', shooter: 'you', short: 3 };
  beltPenalty(S, 'you', r);
  assert.equal(r.short, 3 + PLUS.belt.refusedOffice * OFFICE.point);
  const w = { total: 28 };
  beltRecovery(S, 'you', r, w);
  assert.deepEqual(w, { total: 0, beltPaid: 40, beltBack: 28 });
  assert.equal(S.champ, 'you');
});

test('both suspects look the same when the hidden outcome changes, and a reload preserves it', () => {
  const S = Array.from({ length: 20 }, (_, i) => champion(50, i + 1)).find(s => {
    s.stage = 'town';
    openMissingBelt(s, 'you');
    return s.stage === 'plus';
  });
  assert.ok(S);
  const q = S.plus.page, [a, b] = q.pair;
  for (const who of [a, b, 'car']) {
    assert.deepEqual(missingWords(q), missingWords({ ...q, who }));
    assert.deepEqual(q.pair.map(k => missingLabel(q, k)), q.pair.map(k => missingLabel({ ...q, who }, k)));
  }
  const old = mend(JSON.parse(JSON.stringify(S)));
  assert.equal(old.plus.page.who, q.who);
  act(old, { do: 'plus', k: 'without' });
  act(old, { do: 'ok' });
  assert.equal(old.stage, 'town');
  assert.equal(old.champ, 'you');
  assert.deepEqual(old.card.bouts, S.card.bouts);
});

test('missing belt art, empty envelope clawback and booker seizure copy match the rules', () => {
  const S = champion(0);
  S.show = 4; // Dry Fork -> stable
  assert.equal(bagArt(S, { kind: 'beltMissing' }), 'stable');
  assert.equal(bagArt(S, { kind: 'beltMissing', answer: 'without' }), 'stable');
  assert.equal(bagArt(S, { kind: 'beltMissing', answer: 'booker' }), 'office');
  assert.equal(bagArt(S, { kind: 'beltMissing', answer: 'car' }), 'beltbag');
  assert.equal(bagArt(S, { kind: 'beltMissing', answer: 'silk' }), 'beltbag');
  assert.equal(bagArt(S, { kind: 'beltHold' }), 'beltbag');
  assert.equal(bagArt(S, { kind: 'beltMoney' }), 'office');
  S.show = 6; // Halloway -> dressing
  assert.equal(bagArt(S, { kind: 'beltMissing' }), 'dressing');
  S.show = 1; // Fallow Cross -> locker
  assert.equal(bagArt(S, { kind: 'beltMissing' }), 'locker');

  S.pay = { beltPaid: 40, beltBack: 0 };
  const [emptyLine] = beltWageLines(S);
  assert.doesNotMatch(emptyLine, /\$0/);
  assert.match(emptyLine, /nothing left/i);

  for (let visit = 0; visit < 8; visit++) {
    const taken = holdResult({ kind: 'beltHold', answer: 'taken', who: 'ox', visit, n: 40 });
    assert.match(taken, /the booker/i);
    assert.doesNotMatch(taken, /Ox takes the bag\. He /);
    assert.doesNotMatch(holdWords({ visit }).join(' '), /January|March|July|November|December/);
  }
  for (let recovered = 1; recovered <= 6; recovered++) {
    for (const beltBack of [0, 20]) {
      S.plus.belts.you.recovered = recovered;
      S.pay = { beltPaid: 40, beltBack };
      S.champ = 'vic';
      const [lost] = beltWageLines(S);
      assert.doesNotMatch(lost, /still got it|kept the belt|still champion/i);
      S.champ = 'you';
      const [kept] = beltWageLines(S);
      assert.ok(kept.length > 0);
    }
  }
});
