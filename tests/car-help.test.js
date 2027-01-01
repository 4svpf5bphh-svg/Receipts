import assert from 'node:assert/strict';
import test from 'node:test';
import { carHelp, officeHelp } from '../rules/car-help.js';
import { meeting } from '../rules/cross.js';
import { settleUp } from '../rules/debts.js';
import { newGame } from '../rules/flow.js';
import { outside } from '../rules/receipts.js';
import { grudge, even, receipt } from '../rules/state.js';
import { CAR_HELP, CHASE } from '../rules/table.js';
import { helpWords, homeWords } from '../story/car-help.js';
import { roadYear, words } from '../story/car.js';
import { play } from '../tools/bots.js';

const x = 'dutch';
function partnership() {
  const S = newGame({ seed: 7 });
  S.show = 5;
  S.pairs = [['you', x]];
  S.trips = [{ x, start: 2, rides: 3, left: 0, miles: 130, box: [] }];
  S.people[x].cash = 80;
  S.like[x].you = 4;
  return S;
}
function ready(S, k, n) {
  while (!carHelp(structuredClone(S), 'you', k, n)) S.first++;
}

test('a fit, booked partner pays just the shortfall before the bill is offered', () => {
  const S = partnership(), due = { who: 'burden', n: 62, due: 5 };
  S.bills = [due];
  S.people.you.cash = 40;
  ready(S, 'cash', 22);
  const rng = S.rng, like = structuredClone(S.like);
  settleUp(S, 'you');
  assert.deepEqual(S.bills, []);
  assert.equal(S.people.you.cash, 0);
  assert.equal(S.people[x].cash, 58);
  assert.match(helpWords(S.paid[0].helped), /paid the remaining \$22/);
  assert.match(roadYear(S.trips[0]), /Dutch paid the bill for you/);
  assert.match(roadYear({ ...S.trips[0], x: 'matron' }), /At Kettle Point, the Matron paid the bill for you/);
  assert.deepEqual([S.favours, S.money, S.like, S.rng], [[], [], like, rng]);
  assert.equal(carHelp(S, 'you', 'body', 3), null);
  S.show += CAR_HELP.gap;
  assert.equal(carHelp(S, 'you', 'cash', 3), null);
  ready(S, 'body', 3);
  assert.ok(carHelp(S, 'you', 'body', 3));
  S.show += CAR_HELP.gap;
  assert.equal(carHelp(S, 'you', 'office', 5), null);
});

test('less than three rides, a receipt, a broken promise or a missed booking prevents help', () => {
  const S = partnership();
  ready(S, 'cash', 7);
  for (const fail of [q => { q.trips[0].rides = 2; }, q => { q.trips[0].left = 1; },
    q => { q.people[x].out = 1; }, q => { q.like[x].you = 2; }, q => { q.card.bouts = []; },
    q => { grudge(q, x, 'you', 'shoot'); }, q => { grudge(q, x, 'you', 'shoot'); even(q, x, 'you'); },
    q => { q.log.push({ k: 'lied', by: 'you', to: x }); }]) {
    const save = structuredClone(S);
    fail(save);
    if (save.trips[0].letDown) save.like[x].you = 4;
    assert.equal(carHelp(save, 'you', 'cash', 7), null);
  }
});

test('a partner can take a receipt outside, and it consumes the night’s collection', () => {
  const S = partnership();
  S.stage = 'after';
  S.match = { x, res: { show: S.show }, log: [] };
  S.receipts.push({ by: 'ox', on: 'you', show: 3, why: 'shoot', weight: 5 });
  const p = S.people.you, mate = S.people[x], before = [p.body, mate.body, p.word];
  ready(S, 'body', CHASE.collect);
  outside(S, 'you');
  assert.equal(S.stage, 'after');
  assert.equal(receipt(S, 'ox', 'you'), undefined);
  assert.equal(S.did.receipt, true);
  assert.deepEqual([p.body, mate.body, p.word], [before[0], before[1] - CHASE.collect, before[2]]);
  assert.match(helpWords(S.trips[0].help[0], S), /Dutch.*Ox went home\. Dutch’s Body down 14\./);
});

test('a word in the office transfers five and leaves the later offer and decision alone on the same start', () => {
  const S = partnership();
  S.show = 20;
  S.trips[0].warned = S.show - 1;
  S.people.you.office = 20;
  S.people[x].office = 40;
  ready(S, 'office', CAR_HELP.office);
  const original = structuredClone(S), rng = S.rng;
  officeHelp(S, true);
  assert.deepEqual([S.people.you.office, S.people[x].office, S.rng], [25, 35, rng]);
  for (let rng = 1; rng <= 40; rng++) {
    const old = structuredClone(original), helped = structuredClone(S);
    old.rng = helped.rng = rng;
    meeting(old);
    meeting(helped);
    for (const key of ['asked', 'offer', 'intent', 'reason', 'plan']) assert.equal(helped.trips[0][key], old.trips[0][key]);
    assert.equal(helped.rng, old.rng);
  }
});

test('every regular partner has one home line per burden and it comes up on the third ride', () => {
  const S = partnership();
  const lines = new Set();
  for (const x of [...Object.keys(S.people).filter(id => id !== 'you'), 'matron']) {
    for (const burden of ['pills', 'parents', 'family', 'drink', 'ex', 'business']) {
      const line = homeWords({ ...S, burden }, { x, home: S.show });
      assert.ok(line && !lines.has(line));
      lines.add(line);
    }
  }
  const at = new Set();
  play(4, 'climber', { shows: 18, partner: 'loyal', each(q) {
    const t = q.trips?.at(-1);
    if (q.stage !== 'car' || q.car !== 'box' || !t || t.home !== q.show) return;
    assert.ok(!at.has(t.x));
    at.add(t.x);
    assert.equal(t.rides, CAR_HELP.rides);
    assert.ok(words(q)[1].includes(homeWords(q, t)));
    assert.deepEqual(words(q), words(structuredClone(q)));
  } });
  assert.ok(at.size > 0);
});
