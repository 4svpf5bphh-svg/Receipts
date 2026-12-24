import test from 'node:test';
import assert from 'node:assert/strict';
import { SEATS, T } from '../rules/table.js';
import { newTour, page, seatOf, secret } from '../rules/state.js';
import { morning } from '../rules/jobs.js';
import { fight } from '../rules/match.js';
import { payUp } from '../rules/house.js';
import { recommendations, pickBookings, borrowable, lend, envelopeLoan, requests, settleUps, collectHat, officeMorning } from '../rules/office.js';
import { load, fromCode, newCompany } from '../solo/game.js';

function run(iterator, choose = () => null) {
  for (let r = iterator.next(); !r.done; r = iterator.next(choose(r.value))) {}
}
function show(day, seed = 42) {
  const s = newTour(seed);
  s.day = day;
  morning(s);
  return s;
}

test('a sealed office recommendation changes the list without naming the speaker, and exactly two matches use the push', () => {
  const s = show(T.list[0]);
  const p = seatOf(s, 'vic');
  seatOf(s, 'you').office = 4;
  seatOf(s, 'ox').office = 4;
  run(recommendations(s), (q) => q.seat === 'you' || q.seat === 'colt' ? { who: 'vic', kind: 'push' } : null);
  assert.equal(page(s, 'vic').log.some((e) => e.k === 'myWord'), false);
  run(pickBookings(s));
  assert.equal(p.booking.kind, 'push');
  assert.equal(p.booking.left, 2);
  assert.equal(p.over, T.start.over + 1);
  assert.equal(s.secret.find((e) => e.k === 'booking' && e.who === 'vic').mentions, 2);
  assert.equal(page(s, 'vic').log.find((e) => e.k === 'booking').by, undefined);
  let bookings = 0;
  for (s.day++; s.day <= T.last; s.day++) {
    const before = p.booking?.left;
    morning(s);
    if (before !== p.booking?.left) {
      assert.ok(s.tonight.matches.some((m) => m.w === 'vic'));
      bookings++;
    }
  }
  assert.equal(bookings, 2);
});

test('loans are private, capped and paid down with envelopes and the last due amount', () => {
  const s = show(T.shop[0]);
  const p = seatOf(s, 'vic');
  const pageBefore = page(s, 'ox');
  for (let i = 0; i < 3; i++) {
    assert.ok(borrowable(s, p, true));
    lend(s, p);
  }
  assert.equal(borrowable(s, p, true), false);
  assert.equal(p.slate, T.slate.limit);
  assert.deepEqual(page(s, 'ox'), pageBefore);
  envelopeLoan(s, p);
  assert.equal(p.slate, T.slate.limit - T.slate.payment);
  s.day = T.slate.due;
  p.cash = 0;
  run(payUp(s));
  assert.equal(p.slate, 0);
  assert.equal(p.arrears, T.due[s.day] + T.slate.limit - T.slate.payment + T.late);
  assert.equal(borrowable(s, p, true), false);
});

test('office can ask only an eligible booked loser to get up', () => {
  let offered = 0;
  for (let seed = 0; seed < 30; seed++) {
    const s = show(4, seed);
    for (const p of s.seats) {
      p.slate = 20;
      p.body.knee = 1;
    }
    s.tonight.matches[0].kind = 'collar';
    run(requests(s), (q) => {
      assert.equal(q.request.kind, 'up');
      assert.equal(q.seat, s.tonight.matches[1].l);
      offered++;
      return true;
    });
  }
  assert.ok(offered);
});

test('a held attempt or a stolen win has the same opponent page when the office asked', () => {
  for (const hold of [false, true]) {
    const worlds = [false, true].map((asked) => {
      const s = show(4);
      const m = s.tonight.matches[0];
      const loser = seatOf(s, m.l);
      if (asked) {
        loser.slate = 20;
        secret(s, 'officeRequest', { who: m.l, request: { kind: 'up', who: m.w }, yes: true });
      }
      const cards = {
        [m.w]: { neck: 'small', treat: 'care', finish: hold ? 'hold' : 'light' },
        [m.l]: { neck: 'small', treat: 'care', finish: 'up' }
      };
      const covered = settleUps(s, asked ? { [m.l]: 'up' } : {}, cards);
      const r = fight(s, m, cards, null, covered.has(m.l));
      assert.equal(r.robbed, !hold);
      if (asked) assert.equal(loser.slate, 10);
      return { s, m, loser };
    });
    for (const id of SEATS.filter((id) => id !== worlds[0].m.l))
      assert.deepEqual(...worlds.map(({ s }) => page(s, id)));
    assert.equal(worlds[1].loser.office - worlds[0].loser.office, hold ? 0 : T.robbedOffice);
  }
});

test('the hat seals amounts, credits paid-in seats, and publishes only the total in the morning', () => {
  const s = show(3);
  s.bank = 50;
  s.tin = T.note * s.day - s.bank - 10;
  run(collectHat(s), (q) => q.seat === 'you' ? 10 : 0);
  assert.equal(s.tin + s.bank, T.note * s.day);
  assert.equal(seatOf(s, 'you').office, T.start.office + 1);
  assert.equal(page(s, 'silk').log.some((e) => e.k === 'hatTotal'), false);
  s.day++;
  officeMorning(s);
  assert.deepEqual(page(s, 'silk').log.find((e) => e.k === 'hatTotal'), { day: 4, k: 'hatTotal', total: 10 });
});

test('round six saves and replays offer a new season', async () => {
  globalThis.localStorage = { getItem: (k) => k === 'receipts-call-5' ? '{"v":5}' : null };
  try {
    assert.deepEqual(load(), { restart: newCompany });
  } finally {
    delete globalThis.localStorage;
  }
  await assert.rejects(fromCode('R5.abc'), /older game/);
});

test('the crowd protects a robbed good guy and rewards a bad guy with two Over', () => {
  const s = show(4);
  const m = s.tonight.matches[0];
  const good = seatOf(s, m.w), bad = seatOf(s, m.l);
  good.alignment = 'good';
  good.lost = T.losses - 1;
  bad.alignment = 'bad';
  const cards = {
    [m.w]: { neck: 'small', treat: 'care', finish: 'light' },
    [m.l]: { neck: 'small', treat: 'care', finish: 'up' }
  };
  const r = fight(s, m, cards);
  assert.equal(r.robbed, true);
  assert.equal(good.over, T.start.over);
  assert.equal(bad.over, T.start.over + T.badOver);
});
