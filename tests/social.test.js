import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, note, page, seatOf } from '../rules/state.js';
import { T } from '../rules/table.js';
import { claim } from '../rules/talk.js';
import { listening, overhear, sendRelay, pendingRelay, finishRelay } from '../rules/social.js';
import { startRows, apart } from '../rules/rows.js';
import { bell, ride } from '../rules/cars.js';
import { lines, shake } from '../rules/deals.js';
import { rooms } from '../rules/night.js';

const setup = () => {
  const S = newTour('boiler');
  S.day = T.social.from;
  S.tonight = { tin: 'vic', keys: 'ox', cars: {}, matches: [] };
  return S;
};
const packed = { k: 'case', who: 'ox', v: true, src: 'say' };

test('boiler uses what was actually said and seals words and listeners from other seats', () => {
  const S = setup();
  note(S, 'all', 'met', { a: 'vic', b: 'silk' });
  const said = claim(S, 'vic', 'silk', packed);
  const q = listening(S, 'you');
  assert.equal(q.said, said);
  assert.equal(q.said.day, S.day);
  const untouched = page(S, 'colt');
  overhear(S, 'you', q);
  assert.deepEqual(page(S, 'colt'), untouched);
  assert.deepEqual(page(S, 'you').log.find((e) => e.k === 'heard').c, said.c);
  assert.equal(page(S, 'you').log.find((e) => e.k === 'heard').by, said.by);
  claim(S, 'you', 'ox', { ...packed, src: 'overheard' });
  assert.equal(S.secret.at(-1).source, true);
  claim(S, 'colt', 'ox', { ...packed, src: 'overheard' });
  assert.equal(S.secret.at(-1).source, false);
  assert.equal(listening(S, 'vic'), null);
});

test('a changed message is indistinguishable to the recipient and the sender', () => {
  const run = (original, answer) => {
    const S = setup();
    assert.ok(sendRelay(S, 'vic', 'silk', 'ox', original));
    assert.equal(sendRelay(S, 'vic', 'birdie', 'colt', original), false);
    assert.equal(sendRelay(S, 'colt', 'birdie', 'ox', original), false);
    const sender = page(S, 'vic');
    finishRelay(S, pendingRelay(S, 'silk', 'ox'), answer, claim);
    assert.deepEqual(page(S, 'vic'), sender);
    return page(S, 'ox');
  };
  assert.deepEqual(run(packed, { carry: true }), run({ ...packed, v: false }, { change: packed }));
});

test('rows stop deals, rides and rooms and a faithful runner can end one', () => {
  const S = setup();
  const vic = seatOf(S, 'vic');
  vic.trust.silk = T.social.rowAt;
  vic.trust.ox = T.social.rowAt - 1;
  seatOf(S, 'birdie').trust.colt = T.social.rowAt;
  startRows(S);
  assert.equal(S.rows.length, T.social.rowLimit);
  assert.equal(apart(S, 'vic', 'silk'), false);
  assert.equal(apart(S, 'vic', 'ox'), true);
  assert.deepEqual(lines(S, 'vic', 'ox'), []);
  assert.equal(shake(S, 'vic', 'ox', ['favour'], []), false);
  assert.equal(ride(S, 'vic', 'ox', true), false);
  S.tonight.cars = { vic: 'ox', ox: 'vic' };
  assert.equal('half' in rooms(S, vic), false);
  S.tonight.cars = {};
  bell(S);
  assert.notEqual(S.tonight.cars.vic, 'ox');
  assert.ok(S.tonight.cars.vic && S.tonight.cars.ox);
  assert.ok(sendRelay(S, 'vic', 'you', 'ox', packed));
  finishRelay(S, pendingRelay(S, 'you', 'ox'), { carry: true }, claim);
  assert.ok(!apart(S, 'vic', 'ox'));
  assert.equal(vic.trust.ox, T.social.peace);
  assert.equal(seatOf(S, 'ox').trust.vic, T.social.peace);
  assert.equal(vic.trust.you, T.social.thanks);
  assert.equal(S.receipts.length, 0);
  S.day += T.social.rowNights;
  startRows(S);
  assert.equal(apart(S, 'birdie', 'colt'), false);
});
