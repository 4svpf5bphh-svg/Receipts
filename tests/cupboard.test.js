import test from 'node:test';
import assert from 'node:assert/strict';
import { GOODS, SEATS, T } from '../rules/table.js';
import { caseContents, cupboard, photos, morningChoice, finishTreatment } from '../rules/cupboard.js';
import { newTour, note, page, seatOf, secret } from '../rules/state.js';
import { morning } from '../rules/jobs.js';
import { incident } from '../rules/incidents.js';
import { open } from '../rules/receipts.js';

function run(g, choose = () => null) {
  for (let next = g.next(); !next.done; next = g.next(choose(next.value))) {}
}
function show(day) {
  const s = newTour(42);
  s.day = day;
  morning(s);
  return s;
}
test('two sealed bids for one thing charge only the office favourite', () => {
  const s = show(T.shop[0]);
  const vic = seatOf(s, 'vic'), ox = seatOf(s, 'ox');
  vic.office++;
  vic.cash = ox.cash = 100;
  const before = page(s, 'colt');
  let choice, results = [];
  run(cupboard(s), (q) => {
    if (q.ask === 'purchase') results.push([q.seat, q.bought]);
    if (q.ask !== 'cupboard' || !['vic', 'ox'].includes(q.seat)) return null;
    choice = q.shelf.find((k) => k !== 'razor');
    return { item: choice, tape: 'slow' };
  });
  assert.equal(vic.cash, 100 - GOODS[choice].price);
  assert.equal(ox.cash, 100);
  assert.deepEqual(results, [['vic', true], ['ox', false]]);
  assert.deepEqual(page(s, 'colt').me, before.me);
  assert.equal(s.secret.filter((e) => e.k === 'wanted').length, 2);
  assert.equal(s.secret.filter((e) => e.k === 'purchase').length, 1);
});

test('second case is identical to a real empty case outside the owner’s page', () => {
  for (const place of ['room', 'office', 'court']) {
    const ends = [false, true].map((decoy) => {
      const s = show(6), p = seatOf(s, 'vic');
      if (decoy) {
        p.bag.case = 1;
        p.packed = 3;
      }
      const packed = caseContents(s, p, place, ['you']);
      assert.equal(packed, false);
      assert.equal(p.bag.case, undefined);
      note(s, 'all', 'knownCase', { who: 'vic', packed });
      return s;
    });
    for (const id of SEATS.filter((x) => x !== 'vic')) assert.deepEqual(...ends.map((s) => page(s, id)));
    assert.notDeepEqual(...ends.map((s) => page(s, 'vic')));
    assert.equal(caseContents(ends[1], seatOf(ends[1], 'vic'), place, ['you']), true);
  }
});

test('a photograph distinguishes intent only for the camera holder', () => {
  const ends = [null, 'vic'].map((culprit) => {
    const s = show(6), p = seatOf(s, 'you');
    p.bag.camera = 1;
    incident(s, 'truck', ['vic'], culprit);
    run(photos(s, { you: { camera: 'vic' } }));
    assert.equal(p.bag.camera, undefined);
    assert.equal(open(s, 'you', 'vic').length, Number(!!culprit));
    return s;
  });
  for (const id of SEATS.slice(1)) assert.deepEqual(...ends.map((s) => page(s, id)));
  assert.notDeepEqual(...ends.map((s) => page(s, 'you')));
});

test('the alley enables one part tonight and cannot restore a box or expose it to the room', () => {
  const s = show(3), p = seatOf(s, 'you');
  p.body.neck = 0;
  s.tonight.cars.you = 'vic';
  run(morningChoice(s, 'you', 'alley'), () => 'neck');
  assert.equal(p.cash, T.start.cash - T.alley);
  assert.equal(p.body.neck, 1);
  finishTreatment(s);
  assert.equal(p.body.neck, 0);
  assert.equal(page(s, 'vic').log.at(-1).k, 'alley');
  assert.equal(page(s, 'ox').log.some((e) => e.k === 'alley'), false);
});

test('who has the second case, who has the camera and who lost a bid stay sealed', () => {
  const s = show(4);
  const before = page(s, 'you');
  seatOf(s, 'vic').bag.case = 1;
  seatOf(s, 'silk').bag.camera = 1;
  secret(s, 'wanted', { who: 'ox', item: 'case' });
  assert.deepEqual(page(s, 'you'), before);
});
