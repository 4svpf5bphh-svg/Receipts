import assert from 'node:assert/strict';
import test from 'node:test';
import { act, newGame } from '../rules/flow.js';
import { openAfternoon, afternoonBody } from '../rules/afternoon.js';
import { openMissingBelt } from '../rules/bag.js';
import { change } from '../rules/state.js';
import { openStudio } from '../rules/studio.js';
import { mend } from '../rules/mend.js';
import { afternoonWords } from '../story/afternoon.js';

function morning(show, champion, score) {
  const S = newGame({ seed: 11 });
  Object.assign(S, { stage: 'town', show, champ: champion ? 'you' : 'colt', wonAt: 1, time: 3 });
  Object.assign(S.people.you, { body: 90, cash: 100, over: score, word: score, office: score, burn: score });
  S.card.bouts = [{ a: 'you', b: 'silk', win: 'silk', lose: 'you', title: champion }];
  return S;
}
const pick = (S, k) => act(S, { do: 'plus', k });
const saved = S => mend(JSON.parse(JSON.stringify(S)));
const score = (S, k) => S.people.you[k];

test('afternoon offer uses the quoted wage, Body, and arrival time for both bookings', () => {
  for (const champ of [false, true]) for (const high of [0, 100]) for (const k of ['proper', 'through', 'no']) {
    const S = morning(3, champ, high);
    openAfternoon(S, 'you');
    assert.ok(afternoonWords(S, S.plus.page).length);
    const C = saved(S);
    const q = C.plus.page;
    assert.equal(q.wage, champ ? 45 : 30);
    const forecast = k === 'no' ? score(C, 'body') : afternoonBody(C, 'you', k).body;
    pick(C, k);
    assert.equal(score(C, 'body'), forecast);
    assert.equal(score(C, 'cash') - score(S, 'cash'), k === 'no' ? 0 : q.wage);
    assert.equal(C.time, k === 'no' ? 3 : q.trouble ? 1 : 2);
    assert.equal(C.champ, S.champ);
    assert.deepEqual(C.card.bouts, S.card.bouts);
    assert.equal(C.stage, 'town');
  }
  const S = morning(3, true, 40);
  openAfternoon(S, 'you');
  change(S, 'you', 'body', -60);
  assert.deepEqual(afternoonBody(S, 'you', 'proper'), { body: 16, doctor: true });
  pick(S, 'proper');
  assert.equal(S.stage, 'doctor');
});

test('morning offers never displace the match or replace a show with another new offer', () => {
  for (let show = 1; show <= 24; show++) {
    const S = morning(show, true, 50);
    const q = { ...S.card.bouts[0] };
    openStudio(S, 'you');
    openAfternoon(S, 'you');
    openMissingBelt(S, 'you');
    if (S.stage !== 'plus') continue;
    const { kind } = S.plus.page;
    if (kind === 'studio') pick(S, 'bed');
    if (kind === 'afternoon') pick(S, 'no');
    if (kind === 'beltMissing') {
      pick(S, 'booker');
      act(S, { do: 'ok' });
    }
    assert.equal(S.stage, 'town');
    assert.deepEqual(S.card.bouts[0], q);
    assert.equal(S.champ, 'you');
  }
});

test('a repeat leaves room for every remaining studio and a belt encounter', () => {
  const S = Array.from({ length: 30 }, (_, i) => {
    const q = morning(21, true, 50);
    q.first = i + 1;
    q.people.you.cash = 20;
    q.plus.afternoons = { you: { seen: true } };
    for (const show of [5, 11, 17]) q.log.push({ k: 'studio', by: 'you', show, match: 'bed' });
    for (const show of [3, 9, 15]) q.log.push({ k: 'afternoon', by: 'you', show, answer: 'no' });
    return q;
  }).find(q => { const copy = saved(q); openAfternoon(copy, 'you'); return copy.stage === 'plus'; });
  assert.ok(S);
  const room = saved(S);
  openAfternoon(room, 'you');
  assert.equal(room.plus.page.kind, 'afternoon');
  const full = saved(S);
  for (const e of full.log.filter(e => e.k === 'studio')) Object.assign(e, { match: 'sheet', mic: 'sell' });
  openAfternoon(full, 'you');
  assert.equal(full.stage, 'town');
  assert.ok(!full.plus.page);
});

test('the telephone request comes first, and a missed booking leaves the belt encounter available', () => {
  const savedRequests = Array.from({ length: 40 }, (_, i) => {
    const S = newGame({ seed: i + 1, burden: 'family' });
    Object.assign(S, { show: 8, champ: 'you', wonAt: 4, stage: 'request' });
    S.request = { k: 'family', due: 8, to: 'town' };
    return S;
  });
  const original = savedRequests.find(S => {
    const copy = saved(S);
    act(copy, { do: 'answer', k: 'late' });
    return copy.plus.page?.kind === 'beltMissing';
  });
  assert.ok(original);
  const late = saved(original);
  act(late, { do: 'answer', k: 'late' });
  assert.equal(late.plus.page.kind, 'beltMissing');
  assert.equal(late.request.answer, 'late');
  assert.equal(late.time, 1);
  const school = saved(original);
  act(school, { do: 'answer', k: 'school' });
  assert.equal(school.stage, 'missed');
  assert.equal(school.request.answer, 'school');
  assert.ok(!school.plus.belts?.you?.missing);
  assert.ok(!school.plus.page);
});

test('a missing belt leaves every kind of card intact after every way out', () => {
  const fixture = Array.from({ length: 40 }, (_, i) => {
    const S = newGame({ seed: i + 1 });
    Object.assign(S, { show: 4, champ: 'you', wonAt: 2, stage: 'town' });
    openMissingBelt(S, 'you');
    return S;
  }).find(S => S.plus.page?.kind === 'beltMissing');
  assert.ok(fixture);
  for (const mine of ['jacks', 'tag', 'rope', 'anywhere', 'quit', 'triple', null]) {
    for (const k of ['booker', 'without', ...fixture.plus.page.pair, 'car']) {
      const S = saved(fixture);
      S.card.mine = mine;
      const card = structuredClone(S.card);
      pick(S, k);
      if (!S.plus.page.answer) pick(S, 'without');
      act(S, { do: 'ok' });
      assert.equal(S.stage, 'town');
      assert.equal(S.champ, 'you');
      assert.deepEqual(S.card, card);
      assert.equal(S.people.you.out, 0);
    }
  }
});
