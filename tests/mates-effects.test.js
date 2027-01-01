import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, close } from '../mates/tour.js';
import { DEFAULT_PLAN } from '../mates/match.js';
import { hexRoll, MT, rngOf, seatPower, T } from '../mates/table.js';
import { resolveTin } from '../mates/side.js';
import { view } from '../mates/view.js';

const roll = hexRoll('fix 2');
const setup = { seed: roll, players: [{}, {}, {}, {}] };
const draft = (things = [], extra = {}) => ({ visit: 1, things, ...extra });
const second = (extra = {}) => ({ visit: 2, plan: DEFAULT_PLAN, ...extra });
const bout = (a, b, title = false) => ({ a, b, win: a, lose: b, pos: title ? 4 : 1, title });
const offer = (to, ask, val = null) => ({ do: 'env', to, ask, val, give: { k: 'none' } });

test('a successful call out and word with the booker both reach the next rankings', () => {
  let start = begin(setup);
  start.prevRoll = hexRoll('successful microphone');
  let first;
  for (let i = 0; i < 20; i++) {
    start.prevRoll = hexRoll('mic', i);
    first = close(start, { p1: draft([{ do: 'booker', k: 'belt' }, { do: 'mic', k: 'call' }]) }, roll);
    if (first.people.p1.marks.called) break;
  }
  assert.equal(first.people.p1.marks.belt, 1);
  assert.equal(first.people.p1.marks.called, 1);
  const cleared = structuredClone(first);
  cleared.people.p1.marks = {};
  const ranked = close(first, {}, roll);
  const bare = close(cleared, {}, roll);
  const score = state => state.line.find(x => x.id === 'p1').score;
  assert.equal(score(ranked) - score(bare), MT.bookerBeltLine + MT.micCallLine);
  assert.deepEqual(ranked.people.p1.marks, {});
});

test('a fake working agreement counts as an agreement broken in the match', () => {
  const start = begin(setup);
  start.card.bouts = [bout('p1', 'p2')];
  const turn = close(start, { p1: draft([offer('p2', 'work', 'allout')]) }, roll);
  const [envelope] = view(turn, 'p2').incoming;
  const next = close(turn, {
    p1: second({ plan: { ...DEFAULT_PLAN, work: 'allout' } }),
    p2: second({ replies: { [envelope.id]: 'fake' } })
  }, roll);
  const result = view(next, 'p1').last.results[0];
  assert.equal(result.agreedWork, 'allout');
  assert.equal(result.bBrokeWork, true);
  assert.equal(result.aBrokeWork, false);
  assert.ok(next.receipts.some(r => r.by === 'p1' && r.on === 'p2' && r.why === 'plan'));
  assert.ok(next.charges.some(c => c.who === 'p2' && c.k === 'plan'));
});

test('accepted rides connect four people into one car without a second agreement', () => {
  const start = begin(setup);
  const turn = close(start, {
    p1: draft([offer('p2', 'ride'), offer('p3', 'ride')]),
    p4: draft([offer('p2', 'ride')])
  }, roll);
  const replies = id => Object.fromEntries(view(turn, id).incoming.map(e => [e.id, 'yes']));
  const next = close(turn, { p2: second({ replies: replies('p2'), bed: 'motel' }), p3: second({ replies: replies('p3') }) }, roll);
  for (const id of start.humans) {
    const night = view(next, id).last.myNight;
    assert.deepEqual(night.company.slice().sort(), start.humans.filter(h => h !== id));
    assert.ok(night.company.includes(night.learned.about));
  }
  assert.equal(view(next, 'p2').last.myNight.cost, MT.mateMotel + MT.matePetrol);
});

test('a hurt champion can work with pills or sit out and hand back the belt before the bell', () => {
  const start = begin(setup);
  start.people.p1.body = 15;
  start.champ = 'p1';
  start.card.bouts = [bout('p1', 'p2', true), bout('p3', 'ox')];
  const works = close(start, { p1: draft([], { doctor: 'pill' }) }, roll);
  assert.equal(view(works, 'p1').myBout.title, true);
  assert.ok(works.people.p1.body > start.people.p1.body);
  const out = close(start, { p1: draft([], { doctor: 'out' }) }, roll);
  assert.equal(out.champ, null);
  assert.equal(view(out, 'p1').myBout, null);
  assert.ok(view(out, 'p2').myBout.title);
  assert.deepEqual(view(out, 'p2').card.withdrawals, ['p1']);
  assert.ok(close(out, {}, roll).lastShow.results.every(r => r.a !== 'p1' && r.b !== 'p1'));
});

test('the hammer keeps you out of the next show and leaves half the bill outstanding', () => {
  const start = begin({ ...setup, players: [{ burden: 'pills' }, {}, {}, {}] });
  const turn = close(start, {}, roll);
  turn.people.p1.cash = 0;
  turn.people.p1.terms.warned = 1;
  turn.bills.p1 = [{ who: 'burden', n: 200, due: 1 }];
  const next = close(turn, {}, roll);
  assert.equal(view(next, 'p1').me.away, 'knees');
  assert.equal(view(next, 'p1').myBout, null);
  assert.equal(next.bills.p1[0].n, 100);
  const resumed = close(close(next, {}, roll), {}, roll);
  assert.equal(resumed.people.p1.out, 0);
});

test('missing the ward payment brings a funeral and a choice about the show', () => {
  const start = begin({ ...setup, players: [{ burden: 'parents' }, {}, {}, {}] });
  const turn = close(start, {}, roll);
  turn.people.p1.cash = 0;
  turn.people.p1.terms.warned = 1;
  turn.bills.p1 = [{ who: 'burden', n: 200, due: 1 }];
  const next = close(turn, {}, roll);
  assert.equal(view(next, 'p1').me.terms.funeral, 1);
  const go = close(next, { p1: draft([], { funeral: 'go' }) }, roll);
  const stay = close(next, { p1: draft([], { funeral: 'stay' }) }, roll);
  assert.equal(view(go, 'p1').me.away, 'funeral');
  assert.equal(view(go, 'p1').myBout, null);
  assert.ok(stay.people.p1.burn > go.people.p1.burn);
});

test('strapping removes the injury penalty from the fight on that night', () => {
  const start = begin({ ...setup, players: [{ burden: 'business' }, {}, {}, {}] });
  start.people.p1.hurt = { knees: 3 };
  const regular = close(start, {}, roll);
  const strapped = close(start, { p1: draft([], { strap: true }) }, roll);
  assert.equal(regular.people.p1.cash - strapped.people.p1.cash, 12);
  assert.equal(seatPower(strapped, 'p1') - seatPower(regular, 'p1'), T.lasting.pain);
  const unstrapped = structuredClone(strapped);
  delete unstrapped.people.p1.strapped;
  assert.equal(close(unstrapped, {}, roll).people.p1.body - close(strapped, {}, roll).people.p1.body, 12);
});

test('a purchased coach is for the following show', () => {
  const start = begin(setup);
  start.show = 2;
  start.tin = { item: 'coach' };
  const turn = close(start, { p1: draft([], { bid: 25 }) }, roll);
  assert.equal(turn.coach, undefined);
  const next = close(turn, {}, roll);
  assert.equal(next.coach, 'p1');
  const after = close(close(next, {}, roll), {}, roll);
  assert.notEqual(after.coach, 'p1');
});

test('a solicitor’s card gets one dismissal and is used up', () => {
  const start = begin({ ...setup, players: [{ burden: 'ex' }, {}, {}, {}] });
  start.court = { who: 'p1', by: 'vic', k: 'chair', show: 0 };
  const turn = close(start, {}, roll);
  const next = close(turn, { p1: second({ vote: 'card' }) }, roll);
  assert.equal(next.lastShow.court.guilty, false);
  assert.equal(next.people.p1.items.card, undefined);
  next.court = start.court;
  const again = close(next, {}, roll);
  assert.throws(() => close(again, { p1: second({ vote: 'card' }) }, roll), /plea/);
});

test('hanging out yields a concrete fact, and a relayed fact says what was learnt', () => {
  const start = begin(setup);
  start.people.p2.cash = 0;
  const turn = close(start, { p1: draft([{ do: 'npc', who: 'vic', k: 'hang' }]) }, roll);
  const [fact] = view(turn, 'p1').facts;
  assert.deepEqual(fact, { about: 'p2', k: 'short', show: 1, from: 'vic' });
  const next = close(turn, {}, roll);
  const told = close(next, { p1: draft([], { stir: { k: 'truth', about: 'p2', who: 'p3' } }) }, roll);
  assert.deepEqual(view(told, 'p3').notices.find(n => n.k === 'stir'), { k: 'stir', story: 'short', about: 'p2', from: 'p1' });
  start.people.p2.cash = 100;
  assert.equal(view(close(start, { p1: draft([{ do: 'npc', who: 'vic', k: 'hang' }]) }, roll), 'p1').facts.length, 0);
});

test('ordinary person bids can win the coach, photograph and diary in the tin', () => {
  for (const item of ['coach', 'photo', 'diary']) {
    let won = 0;
    for (let i = 0; i < 500; i++) {
      const start = begin(setup);
      start.tin = { item, target: 'vic' };
      start.bids = { p2: 16 };
      if (resolveTin(start, rngOf(roll, item, i)).winner === 'p2') won++;
    }
    assert.ok(won >= 250, `${item}: people won ${won} of 500 sales`);
  }
});
