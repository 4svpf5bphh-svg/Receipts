import test from 'node:test';
import assert from 'node:assert/strict';
import { T, GOODS, AIMS } from '../rules/table.js';
import { newTour, page, seatOf } from '../rules/state.js';
import { morning } from '../rules/jobs.js';
import { fight } from '../rules/match.js';
import { count } from '../rules/house.js';
import { cupboard, helps } from '../rules/cupboard.js';
import { ending } from '../rules/endings.js';
import { ticks, verdict } from '../story/goals.js';
import { results } from '../story/levels.js';
import { addSeason, past } from '../solo/past.js';

const run = (g, choose = () => null) => {
  for (let next = g.next(); !next.done; next = g.next(choose(next.value))) {}
};
const show = (day, setup = {}) => {
  const S = newTour(42, setup);
  S.day = day;
  morning(S);
  return S;
};
const match = (S, a, b = {}) =>
  fight(S, { w: 'you', l: 'vic' }, {
    you: { neck: 'small', treat: 'care', finish: 'hold', ...a },
    vic: { neck: 'small', treat: 'care', finish: 'stay', ...b }
  });

test('the outlaw with enough stolen wins is never told that they went without', () => {
  for (const [robs, arrears, left, level] of [
    [T.outlaw, 0, null, 'major'],
    [T.outlaw, 40, null, 'minor'],
    [T.outlaw, 0, 'you', 'minor'],
    [T.outlaw - 1, 0, null, 'victory'],
    [T.outlaw - 1, 40, null, 'defeat']
  ]) {
    const S = newTour(3, { you: { aim: 'outlaw' } });
    Object.assign(S, { day: T.last, tin: 2000, ...(left ? { left, gone: 'silk', cargo: [], clear: true } : {}) });
    Object.assign(S.seats[0], { robs, arrears });
    ending(S);
    const me = S.seats[0];
    assert.equal(me.marks.level, level);
    assert.equal(ticks(S, me)[2].yes, robs >= T.outlaw);
    assert.equal(/didn’t get what/.test(verdict(me)), robs < T.outlaw);
    assert.ok(verdict(me).endsWith(results[level] + '.'));
  }
});
test('a company that owes the bank takes everybody down who stayed', () => {
  const S = newTour(3);
  Object.assign(S, { day: T.last, tin: T.note * T.last - 1 });
  assert.ok(ending(S).seats.every((p) => !p.marks.up));
  S.tin++;
  assert.ok(ending(S).seats.every((p) => p.marks.up));
});
test('two safe matches running cost a point of Over, and something big starts the count again', () => {
  const S = show(1);
  const quiet = () => S.seats[0].changes.filter((e) => e.why === 'quiet').length;
  const count = ['small', 'big', 'small', 'small', 'small'].map((neck) => {
    match(S, { neck });
    return quiet();
  });
  assert.deepEqual(count, [0, 0, 0, 1, 1]);
});
test('a big one that goes wrong costs Over', () => {
  const S = show(2);
  match(S, { neck: 'big' }, { treat: 'hurt' });
  assert.equal(S.seats[0].changes.filter((e) => e.why === 'fell').length, 1);
});
test('a fan is worth money in the envelope, and more with pictures to sign', () => {
  const S = show(2), me = S.seats[0];
  me.bag.pictures = GOODS.pictures.uses;
  me.over = 6;
  const before = me.cash;
  count(S, [], 0, {});
  const [pay, signed] = ['pay', 'pictures'].map((why) => me.changes.find((e) => e.why === why)?.n);
  assert.equal(signed, T.photo * 6);
  assert.ok(me.cash - before >= pay + signed);
  assert.equal(me.bag.pictures, GOODS.pictures.uses - 1);
});
test('coins beat being held down once, and only the last page says how', () => {
  const S = show(1), me = S.seats[0];
  me.bag.coins = 1;
  const r = fight(S, { w: 'vic', l: 'you' }, {
    vic: { neck: 'small', treat: 'care', finish: 'hold' }, you: { neck: 'small', treat: 'care', finish: 'up' } });
  assert.equal(r.win, 'you');
  assert.equal(me.robs, 1);
  assert.equal(me.bag.coins, undefined);
  assert.ok(S.secret.some((e) => e.k === 'cards' && e.coins));
  assert.doesNotMatch(JSON.stringify(page(S, 'vic')), /coins/);
});
test('something bought for somebody else lands in their bag, and counts for the one who came to help', () => {
  const S = show(T.shop[0], { you: { aim: 'shepherd', pick: 'colt' } });
  const me = S.seats[0], colt = seatOf(S, 'colt');
  me.cash = 100;
  const trust = colt.trust.you;
  run(cupboard(S), (q) => (q.ask === 'cupboard' && q.seat === 'you' ? { item: 'pictures', to: 'colt' } : null));
  assert.equal(colt.bag.pictures, GOODS.pictures.uses);
  assert.equal(me.bag.pictures, undefined);
  assert.equal(me.cash, 100 - GOODS.pictures.price);
  assert.equal(me.gave, GOODS.pictures.price);
  assert.ok(colt.trust.you > trust);
  assert.ok(page(S, 'colt').log.some((e) => e.k === 'gift' && e.by === 'you'));
  assert.ok(!page(S, 'ox').log.some((e) => e.k === 'gift'));
});
test('the shelf has something for every reason for coming', () => {
  for (const aim of AIMS) assert.ok(Object.keys(GOODS).some((k) => helps({ aim, robs: 0, office: 0, great: false }, k)), aim);
});
test('finished seasons are kept, newest first, with the best of each reason', () => {
  const kept = {};
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) };
  for (let i = 0; i < 15; i++)
    addSeason({ seed: String(i), aim: 'outlaw', level: ['minor', 'major', 'defeat'][i % 3], line: 'x', text: 'season ' + i });
  addSeason({ seed: '14', aim: 'outlaw', level: 'defeat', line: 'x', text: 'season 14' });
  const { seasons, best } = past();
  assert.equal(seasons.length, 12);
  assert.equal(seasons[0].text, 'season 14');
  assert.equal(seasons[1].text, 'season 13');
  assert.equal(best.outlaw, 'major');
  delete globalThis.localStorage;
});
