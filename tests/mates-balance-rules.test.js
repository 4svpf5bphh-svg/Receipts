import test from 'node:test';
import assert from 'node:assert/strict';
import { DEBTS } from '../rules/debts.js';
import { kickOdds } from '../mates/match.js';
import { hexRoll, winterBills } from '../mates/table.js';
import { begin, close } from '../mates/tour.js';
import { view } from '../mates/view.js';

const seed = hexRoll('referee');
const setup = { seed, players: [{}, {}, {}] };

test('only Teddy takes a payment, and the button includes the eight-point advantage', () => {
  const tour = begin(setup);
  const b = { a: 'p1', b: 'ox', win: 'ox', lose: 'p1', title: false, pos: 1 };
  tour.card.bouts = [b];
  const ask = { p1: { visit: 1, things: [{ do: 'ref' }] } };
  assert.equal(view(tour, 'p1').canBuyRef, false);
  assert.throws(() => close(tour, ask, seed), /ref action/);
  tour.card.ref = 'teddy';
  assert.equal(view(tour, 'p1').canBuyRef, true);
  const next = close(tour, ask, seed);
  assert.equal(tour.people.p1.cash - next.people.p1.cash, 15);
  assert.equal(view(next, 'p1').kickOdds, kickOdds(tour, 'p1', b, 8));
  assert.ok(view(next, 'p1').kickOdds > kickOdds(tour, 'p1', b));
});

test('six-show bills are higher without changing solo due dates or amounts', () => {
  for (const [burden, [solo]] of Object.entries(DEBTS)) {
    const before = structuredClone(solo);
    for (const [i, [when, amount]] of winterBills(burden).entries()) {
      assert.equal(when, before[i][0]);
      assert.ok(amount > before[i][1]);
    }
    assert.deepEqual(solo, before);
  }
});
