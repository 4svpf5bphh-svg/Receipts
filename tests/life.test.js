// The microphone, ribs, the road, the motel and the bar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, SEATS } from '../rules/table.js';
import { newTour, page, seatOf, others } from '../rules/state.js';
import { owes } from '../rules/receipts.js';
import { microphone, planFor, ribs, settleRib, letterOut, roadblock, alarm, scenes, bar } from '../rules/life.js';
import { roadTrouble } from '../rules/trouble.js';
import { Game, newSave } from '../solo/game.js';
import { choices } from '../rules/state.js';
import { promoLines, promoEffect } from '../story/promos.js';
import { motelWords } from '../story/motel.js';
import { ribText, troubles, choseLine, ownCost, allCost } from '../story/life.js';
import { problem } from '../story/trouble.js';
import { anything } from './helpers.js';

const answers = (run, reply) => {
  const seen = [];
  for (let x = run.next(); !x.done; ) {
    seen.push(x.value);
    x = run.next(reply(x.value));
  }
  return seen;
};
function road(seed = 1, day = 4) {
  const S = newTour(seed);
  S.day = day;
  S.tonight = { cars: { you: 'vic', vic: 'you', silk: 'colt', colt: 'silk', birdie: 'ox', ox: 'birdie' }, matches: [{ w: 'you', l: 'vic', title: true }], keys: 'ox', tin: 'silk' };
  S.tin = 300;
  return S;
}
const seedFor = (day, kind) => Array.from({ length: 200 }, (_, i) => i + 1).find((s) => planFor(road(s, day)) === kind);
const words = (s) => s.split(/\s+/).filter((x) => /\w/.test(x)).length;

test('every rib, one policeman and one fire bell come round in each season, on nights that change', () => {
  const nights = new Set();
  for (let seed = 1; seed < 40; seed++) {
    const plan = Array.from({ length: T.last }, (_, i) => planFor(road(seed), i + 1));
    for (const k of ['call', 'nails', 'letter', 'police', 'fire']) assert.equal(plan.filter((x) => x === k).length, 1, k);
    nights.add(plan.join());
  }
  assert.ok(nights.size > 10);
});
test('the microphone sells tickets, talks somebody up, or spends a receipt', () => {
  const at = (reply, before = () => {}) => {
    const S = road();
    before(S);
    const [q] = answers(microphone(S), reply);
    return { S, q, e: S.log.at(-1).event };
  };
  let { S, q } = at(() => ({ kind: 'sell' }));
  assert.equal(S.tin, 300 + T.life.sell);
  const who = others(q.seat)[0], over = seatOf(newTour(1), who).over;
  ({ S } = at(() => ({ kind: 'over', who })));
  assert.equal(seatOf(S, who).over, over + T.life.promo);
  // Without a receipt there's nothing to say, so tickets get sold.
  assert.equal(at(() => ({ kind: 'shoot', who })).e.kind, 'sell');
  const x = at(() => ({ kind: 'shoot', who }), (s) => owes(s, q.seat, who, 'hurt', true, { day: 2 }));
  assert.equal(x.e.kind, 'shoot');
  assert.equal(seatOf(x.S, who).over, over - T.life.promo);
  assert.ok(!x.S.receipts?.some((r) => r.by === q.seat && r.open));
});
test('nobody is told what the rib is, and an accident of the draw looks the same as an idea', () => {
  const S = road(1, 3);
  const qs = answers(ribs(S), () => null);
  assert.ok(qs.every((q) => !('kind' in q)));
  assert.equal(S.tonight.rib.by, null);
  const named = road(1, 3);
  answers(ribs(named), (q) => (q.seat === 'vic' ? { who: 'silk' } : null));
  assert.equal(named.tonight.rib.by, 'vic');
  assert.ok(named.tonight.rib.near.includes('vic'));
  assert.equal(named.tonight.rib.near.length, S.tonight.rib.near.length);
  const e = { k: 'trouble', job: 'rib', day: 3, kind: 'nails', victim: 'silk', near: ['vic', 'ox'] };
  assert.equal(ribText(e), ribText({ ...e, culprit: 'vic' }));
});
test('only the victim sees the letter, and everybody hears in the morning if they packed', () => {
  const day = T.life.ribs.find((d) => planFor(road(5), d) === 'letter');
  const S = road(5, day);
  answers(ribs(S), (q) => (q.seat === 'vic' ? { who: 'silk' } : null));
  assert.deepEqual(S.log.find((x) => x.event.k === 'letter').see, ['silk']);
  seatOf(S, 'silk').packed = day;
  settleRib(S);
  assert.ok(!S.log.some((x) => x.event.k === 'trouble'));
  S.day++;
  letterOut(S);
  assert.deepEqual(S.log.find((x) => x.event.k === 'letterOut').see, 'all');
  assert.equal(S.log.find((x) => x.event.k === 'letterOut').event.packed, true);
});
test('trouble costs the one who decides, or the company, and only the passenger knows which', () => {
  let own = 0, all = 0;
  for (let seed = 1; seed < 120; seed++)
    for (const self of [true, false]) {
      const S = road(seed, 5);
      if (planFor(S) === 'police') continue;
      const before = S.seats.map((p) => p.cash + p.over + Object.values(p.body).reduce((a, b) => a + b));
      const qs = answers(roadTrouble(S), (q) => ('chose' in q ? null : { self }));
      const asked = qs.filter((q) => !('chose' in q));
      if (!asked.length) continue;
      for (const { event: e, see } of S.log) {
        if (e.k === 'roadChoice') assert.equal(see.length, 2);
        if (e.k !== 'trouble') continue;
        assert.equal(see, 'all');
        assert.doesNotMatch(JSON.stringify(e), /self|culprit|who"/);
        assert.deepEqual(e.near, SEATS.filter((x) => e.near.includes(x)));
        assert.doesNotMatch(problem(e), /undefined/);
      }
      if (!self || asked.some((q) => !q.can)) {
        if (!self) assert.ok(S.tin < 300 && ++all);
      } else {
        assert.equal(S.tin, 300);
        assert.ok(S.seats.some((p, i) => p.cash + p.over + Object.values(p.body).reduce((a, b) => a + b) < before[i]) && ++own);
      }
    }
  assert.ok(own > 20 && all > 20);
});
test('the policeman opens each case that anybody pointed at, and only the pair see', () => {
  const S = road(seedFor(4, 'police'), 4);
  seatOf(S, 'vic').packed = 3;
  const qs = answers(roadblock(S), (q) => (q.opened ? null : q.seat === 'you' ? 'theirs' : 'mine'));
  const after = qs.find((q) => q.seat === 'you' && q.opened);
  assert.deepEqual(after.opened, [{ who: 'vic', packed: true }]);
  assert.ok(page(S, 'you').log.some((e) => e.k === 'case' && e.boot && e.packed));
  assert.ok(!page(S, 'silk').log.some((e) => e.k === 'case' && e.who === 'vic'));
});
test('a case carried out to the pavement is noticed by two people, and one left behind by everybody', () => {
  const S = road(seedFor(6, 'fire'), 6);
  seatOf(S, 'ox').packed = 3;
  answers(alarm(S), (q) => (q.left ? null : { bring: q.seat === 'ox' }));
  const { event, see } = S.log.find((x) => x.event.k === 'heft');
  assert.equal(event.who, 'ox');
  assert.equal(event.packed, true);
  assert.equal(see.length, T.life.eyes);
  assert.equal(S.log.find((x) => x.event.k === 'fire').event.left.length, SEATS.length - 1);
});
test('a night out tells you something true, and shows your passenger your case', () => {
  const S = road(1, 5);
  for (const id of ['you', 'ox']) seatOf(S, id).outside = S.day;
  seatOf(S, 'you').packed = 4;
  const hands = seatOf(S, 'you').body.hands, over = seatOf(S, 'you').over;
  answers(bar(S), (q) => ({ show: q.seat === 'you' }));
  const told = page(S, 'you').log.find((e) => e.k === 'bar' && e.to === 'you');
  assert.equal(told.aim, seatOf(S, told.who).aim);
  assert.ok(page(S, 'vic').log.some((e) => e.k === 'heft' && e.who === 'you' && e.packed));
  assert.equal(seatOf(S, 'you').body.hands, hands - 1);
  assert.equal(seatOf(S, 'you').over, over + T.life.promo);
});
test('every line fits, and every answer that the rules know has words', () => {
  assert.deepEqual(Object.keys(motelWords).sort(), Object.keys(T.life.scene).sort());
  for (const [k, x] of Object.entries(motelWords)) {
    assert.equal(x.choices.length, T.life.scene[k].does.length, k);
    assert.equal(x.answers.length, x.choices.length, k);
    for (const s of [x.line, ...x.answers]) assert.ok(words(s) <= 40, k + ' ' + words(s));
    assert.ok(T.life.scene[k].cast.includes(x.who), k);
  }
  assert.deepEqual(Object.keys(troubles).sort(), Object.keys(T.road.kinds).sort());
  for (const [k, { own, truck }] of Object.entries(T.road.kinds)) {
    assert.ok(words(troubles[k].line) <= 34, k);
    assert.equal(!!troubles[k].noun, !truck, k);
    assert.doesNotMatch(ownCost(own) + allCost(truck) + choseLine({ mate: 'birdie', own, truck, chose: true }), /undefined/);
  }
  for (const by of SEATS)
    for (const who of others(by))
      for (const kind of ['sell', 'over', 'shoot'])
        for (let day = 2; day <= T.last; day++) {
          const e = { by, kind, day, ...(kind === 'sell' ? {} : { who }), why: 'hurt', on: who, earned: 1 };
          const text = promoLines(e).join(' ');
          assert.ok(words(text) + words(promoEffect(e)) <= 40, text);
          assert.doesNotMatch(text, /undefined|\{/);
        }
});
test('forty seasons of any answers at all get to the end, with every new question asked', () => {
  const asked = {};
  for (let i = 1; i <= 40; i++) {
    const seed = 'life' + i, any = anything(seed);
    const game = new Game({ ...newSave(seed, 'You'), setup: { ...choices(seed, 'you')[0], burden: 'family' } });
    while (game.q) {
      asked[game.q.ask] = (asked[game.q.ask] || 0) + 1;
      game.go(any(game.q));
    }
  }
  for (const k of ['mic', 'rib', 'trouble', 'fire', 'boot', 'scene', 'bar']) assert.ok(asked[k], k);
});
