import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, seatOf, page, note, throwFor } from '../rules/state.js';
import { SEATS, T } from '../rules/table.js';
import { claim } from '../rules/talk.js';
import { reveal } from '../story/lastpage.js';
import { cover, incident, officiate, roadJobs } from '../rules/incidents.js';
import { count } from '../rules/house.js';
import { calls, phone } from '../rules/phone.js';
import { rooms, night } from '../rules/night.js';
import { ending } from '../rules/endings.js';
import { owes } from '../rules/receipts.js';
import { shake, verdict } from '../rules/deals.js';
import { score, danger } from '../seats/worth.js';
import { answer } from '../seats/npc.js';
import { problem } from '../story/trouble.js';
import { morningNotes } from '../story/morning.js';
function setup(seed = 1) {
  const s = newTour(seed, { you: { aim: 'climber' }, vic: { aim: 'outlaw' } });
  s.day = 5;
  s.tin = 350;
  s.tonight = { tin: 'you', keys: 'ox', ref: 'silk', cars: { you: 'vic', vic: 'you' }, matches: [{ w: 'colt', l: 'birdie' }] };
  seatOf(s, 'vic').packed = 2;
  return s;
}
function run(g, f) {
  let r = g.next();
  while (!r.done) r = g.next(f(r.value));
}
for (const [label, actor] of [
  ['shirt', 'silk'],
  ['miscount', 'you'],
  ['snow', 'ox']
])
  test(label + ' hides intent on every other page and in words', () => {
    let i = 0;
    while (throwFor(setup(i), label) >= T.wrong) i++;
    const a = setup(i),
      b = setup(i);
    if (label === 'shirt') {
      const result = officiate(a, { colt: null });
      assert.ok(result.colt);
      assert.equal(verdict('straight', { lean: result.colt }, 'colt'), 'unknown');
      assert.deepEqual(officiate(b, result), result);
    } else if (label === 'miscount') {
      count(a, [], 20, 0);
      count(b, [], 20, 20);
    } else {
      run(roadJobs(a), () => false);
      run(roadJobs(b), (q) => q.ask === 'route');
      assert.ok(a.tonight.late && !a.seats.some((p) => p.called));
    }
    assert.equal(a.secret.at(-1).culprit, null);
    assert.equal(b.secret.at(-1).culprit, actor);
    a.day++;
    b.day++;
    for (const id of SEATS)
      if (id !== actor) {
        const x = page(a, id),
          y = page(b, id);
        assert.deepEqual(x, y);
        assert.deepEqual(morningNotes(x), morningNotes(y));
        const event = x.log.find((e) => e.k === 'trouble');
        assert.equal(problem(event), problem(y.log.find((e) => e.k === 'trouble')));
        if (label === 'miscount') assert.deepEqual(event.near, ['you', 'vic']);
      }
  });
test('bank covers losses, counts towards survival and blocks a passenger without spending their call', () => {
  const s = setup();
  const reserve = T.note * s.day;
  s.tin = reserve + 50;
  run(calls(s), (q) => (q.seat === 'you' ? 'bank' : true));
  assert.equal(s.bank, reserve + 50);
  assert.equal(s.tin, 0);
  assert.equal(phone(s, seatOf(s, 'vic')).value, 0);
  assert.ok(s.seats[0].called && !seatOf(s, 'vic').called && s.receipts[0].why === 'attempt');
  s.tin = -50;
  cover(s);
  assert.equal(s.bank, reserve);
  assert.equal(s.tin, 0);
  run(night(s), () => ({ office: 'vic' }));
  assert.ok(!s.log.some((x) => x.event.by === 'you' && x.event.k === 'inspection'));
  ending(s);
  assert.notEqual(s.seats[0].end, 'lost');
});
test('sitting works only once and a false alarm costs a bed', () => {
  for (const tries of [true, false]) {
    const s = setup();
    run(calls(s), (q) => (q.seat === 'you' ? 'sit' : tries));
    assert.ok(!s.gone && !s.seats.some((p) => p.called));
    assert.equal(phone(s, s.seats[0]).sit, false);
    if (tries) assert.equal(s.receipts[0].by, 'you');
    else {
      assert.deepEqual(rooms(s, s.seats[0]), { car: 0 });
      assert.equal(s.seats[0].word, 1);
    }
  }
});
test('office sees packing after the decision and spends the only call', () => {
  for (const pack of [true, false]) {
    const s = setup();
    run(night(s), (q) => (q.seat === 'you' ? { office: 'vic' } : { pack }));
    assert.equal(seatOf(s, 'vic').caught, pack);
    assert.equal(phone(s, s.seats[0]).bank, false);
    assert.equal(s.seats[0].word, pack ? 4 : 1);
    if (!pack) assert.equal(s.receipts[0].why, 'named');
  }
});
test('rich rides depend on trust and a denial cannot erase a sighting', () => {
  const s = setup();
  const pg = () => page(s, 'you');
  assert.ok(score(pg(), 'vic') <= 0.3);
  s.seats[0].trust.vic = 1;
  assert.ok(score(pg(), 'vic') > 0.3);
  note(s, ['you'], 'sight', { who: 'vic', packed: true });
  const before = danger(pg(), 'vic');
  note(s, ['you'], 'claim', { by: 'vic', to: 'you', c: { k: 'case', who: 'vic', v: false } });
  assert.equal(danger(pg(), 'vic'), before);
});
test('packing outside a seat’s page cannot change whom it names', () => {
  const s = setup(),
    choose = () => answer({ ask: 'night', seat: 'ox', page: page(s, 'ox'), prices: { car: 0 }, names: ['you', 'vic'], office: true });
  const a = choose();
  seatOf(s, 'vic').packed = 0;
  assert.deepEqual(choose(), a);
});
test('a case receipt can buy immediate unpacking witnessed by the holder', () => {
  const s = setup();
  owes(s, 'you', 'vic', 'case', false);
  assert.ok(shake(s, 'you', 'vic', ['quiet'], ['unpack']));
  assert.equal(seatOf(s, 'vic').packed, 0);
  assert.equal(page(s, 'you').log.find((e) => e.k === 'case').packed, false);
});
test('a skim cannot draw from the bank when the gate leaves too little in the tin', () => {
  const s = setup();
  s.bank = 200;
  s.tin = 10;
  count(s, [], 17, 20);
  assert.equal(s.seats[0].skim, 0);
  assert.ok(!s.secret.some((x) => x.k === 'took'));
});
test('tearing the receipt and unpacking can share the same proof in either order', () => {
  for (const swap of [false, true]) {
    const s = setup();
    owes(s, 'you', 'vic', 'case', false);
    assert.ok(swap ? shake(s, 'vic', 'you', ['unpack'], ['tear']) : shake(s, 'you', 'vic', ['tear'], ['unpack']));
    assert.equal(seatOf(s, 'vic').packed, 0);
    assert.ok(!s.receipts[0].open);
  }
});
test('a false accusation hurts the innocent player, but only the ending settles it', () => {
  const s = setup();
  incident(s, 'tin', ['you', 'vic'], 'vic', { n: 20 });
  const before = danger(page(s, 'ox'), 'you');
  s.day++;
  claim(s, 'silk', 'ox', { k: 'blame', who: 'you', key: 0, v: 'you', src: 'saw' });
  assert.ok(danger(page(s, 'ox'), 'you') > before);
  assert.equal(danger(page(s, 'colt'), 'you'), before);
  assert.match(reveal(s, 5).join(' '), /Vic took .* on purpose. Silk blamed you/);
  assert.match(reveal(s, 6).join(' '), /source didn’t check out/);
});
