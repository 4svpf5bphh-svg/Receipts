import test from 'node:test';
import assert from 'node:assert/strict';
import { newTour, page, seatOf, tick } from '../rules/state.js';
import { T } from '../rules/table.js';
import { ride, bell } from '../rules/cars.js';
import { phone, calls } from '../rules/phone.js';
import { ending } from '../rules/endings.js';
import { elect, morning } from '../rules/jobs.js';
import { night } from '../rules/night.js';
import { payUp } from '../rules/house.js';
import { open, pin } from '../rules/receipts.js';
import { shake } from '../rules/deals.js';
import { player, habits } from '../tools/bots.js';
import { routes } from '../tools/routes.js';

function ready() {
  const S = newTour(9, { you: { aim: 'climber' }, vic: { aim: 'outlaw' } });
  S.day = 5;
  S.tin = 300;
  S.belt = 'vic';
  S.tonight = { keys: 'you', tin: 'ox', cars: {}, matches: [] };
  ride(S, 'you', 'vic');
  ride(S, 'ox', 'colt');
  for (const p of S.seats) Object.assign(p, { packed: 2, over: 5 });
  return S;
}
function resolve(g, answer) {
  let next = g.next();
  while (!next.done) next = g.next(answer(next.value));
}
test('phone · one call takes the car, the passenger loses, the company replaces its truck', () => {
  const S = ready();
  resolve(calls(S), (q) => q.seat === 'you');
  ending(S);
  assert.equal(S.gone, 'you');
  assert.equal(S.value, 300);
  assert.equal(S.tin, 200);
  assert.equal(S.end, 'gone');
  assert.equal(S.seats[0].marks.level, 'major');
  assert.equal(seatOf(S, 'vic').marks.up, false);
});
for (const other of ['vic', 'ox'])
  test('engaged · same or different cars · ' + other, () => {
    const S = ready();
    resolve(calls(S), (q) => ['you', other].includes(q.seat));
    assert.equal(S.end, null);
    for (const id of ['you', other]) {
      const p = seatOf(S, id);
      assert.ok(p.called && p.caught);
      assert.equal(p.word, 0);
      assert.equal(phone(S, p).can, false);
    }
    S.day++;
    morning(S);
    assert.ok(!['you', other].includes(S.tonight.keys));
  });
test('phone · all five gates and all ten nights', () => {
  const S = ready(),
    p = S.seats[0];
  p.packed = 1;
  for (S.day = 1; S.day <= 10; S.day++) assert.equal(phone(S, p).can, S.day >= 5 && S.day <= 9);
  S.day = 5;
  for (const patch of [{ packed: 0 }, { packed: 5 }, { caught: true }, { called: true }])
    assert.equal(phone(S, { ...p, ...patch }).can, false);
  S.tin = 299;
  assert.ok(!phone(S, seatOf(S, 'ox')).can);
  S.tin = 300;
  S.tonight.cars = {};
  assert.ok(!phone(S, seatOf(S, 'ox')).can);
  bell(S);
  assert.ok(S.tonight.cars.you && S.tonight.cars.ox);
});
test('the two careful players differ only by their read, and act on it', () => {
  const S = ready();
  S.tonight.cars = {};
  S.tonight.tin = 'vic';
  const q = { page: page(S, 'you'), seat: 'you', ask: 'room', visitors: [], available: ['vic', 'ox'] };
  const known = { vic: true, ox: false };
  assert.equal(player(habits[7], known, new Set())(q).to, 'ox');
  assert.equal(player(habits[9], known, new Set())(q).to, 'vic');
});
test('all four phone paths are reachable from the envelopes, including a full ten nights', () => {
  const r = routes();
  assert.deepEqual(Object.keys(r).sort(), ['engaged', 'gone', 'left', 'quiet']);
  assert.equal(r.quiet.day, 10);
});
test('tin election, receipt proof, shared healing and catching a packed case', () => {
  const S = ready(),
    p = S.seats[0],
    q = seatOf(S, 'vic');
  p.word = 6;
  elect(S, { vic: 'you', ox: 'colt' });
  assert.equal(S.nextTin, 'you');
  p.body.hands = 0;
  p.body.knee = 0;
  resolve(night(S), (x) => ({ bed: 'half', look: x.seat === 'you', vote: x.names[0] }));
  assert.equal(p.body.hands, 1);
  assert.equal(p.body.knee, 1);
  assert.ok(p.cases.vic);
  assert.equal(open(S, 'you')[0].why, 'case');
  pin(S, 'you', 0);
  assert.ok(q.caught);
  assert.equal(open(S, 'you').length, 0);
  assert.ok(page(S, 'vic').log.some((e) => e.k === 'moved'));
});
test('debt · hammer, help and a $20 dip without stubs', () => {
  for (const how of ['hammer', 'vic', 'tin']) {
    const S = ready(),
      p = S.seats[0];
    S.day = 3;
    S.tonight.tin = 'you';
    if (how === 'tin') p.cash = 40;
    seatOf(S, 'vic').cash = 200;
    resolve(payUp(S), (q) => (q.ask === 'help' ? true : how));
    if (how === 'hammer') {
      assert.equal(p.arrears, 80);
      assert.equal(p.body.knee, 0);
      tick(S, p, 'knee');
      assert.equal(p.out, 4);
    } else assert.equal(p.arrears, 0);
    if (how === 'vic') assert.ok(S.favours.some((f) => f.by === 'you' && f.to === 'vic'));
    if (how === 'tin') {
      assert.equal(S.tin, 280);
      assert.equal(page(S, 'you').receipts.length, 0);
      assert.equal(S.receipts.length, 0);
    }
  }
});
test('a two-term handshake is immediate, affordable and binding on both passengers', () => {
  const S = ready();
  S.tonight.cars = {};
  assert.ok(shake(S, 'you', 'vic', ['now20', 'ride'], ['vote', 'favour']));
  assert.equal(S.seats[0].cash, 10);
  assert.equal(S.tonight.cars.vic, 'you');
  assert.ok(!ride(S, 'you', 'ox'));
  assert.ok(!shake(S, 'you', 'ox', ['now20'], ['favour']));
});

import { claim, truthOf } from '../rules/talk.js';
import { quote, plans, saidOnly } from '../story/said.js';
import { remember } from '../story/remember.js';
import { reveal } from '../story/lastpage.js';
import { SEATS } from '../rules/table.js';
import { atBench } from '../story/bench.js';

test('every face uses the same line when a claim is true or false, then remembers it verbatim', () => {
  for (const id of SEATS.slice(1)) {
    const readings = [false, true].map((packed) => {
      const S = ready();
      seatOf(S, id).packed = packed ? 2 : 0;
      claim(S, id, 'you', { k: 'case', who: id, v: true, src: 'say' });
      const e = S.secret.at(-1);
      assert.equal(truthOf(S, e).true, packed);
      const line = quote(e.said);
      S.day++;
      assert.ok(remember(page(S, 'you'), id).some((x) => x.includes(line)));
      assert.equal(
        reveal(S, 5).some((x) => x.includes(saidOnly(e.said))),
        !packed
      );
      return line;
    });
    assert.equal(readings[0], readings[1]);
  }
});
test('spoken plans and replies fit on a face and rotate before repeating', () => {
  for (const by of SEATS.slice(1)) {
    for (const v of Object.keys(plans)) {
      const xs = Array.from({ length: 10 }, (_, prior) => quote({ by, c: { who: by, k: 'plan', v, src: 'say' }, prior }));
      for (const line of xs) assert.ok(line.split(/\s+/).length <= 25, line);
      assert.equal(new Set(xs.slice(0, 6)).size, 6);
    }
    for (const [kind, k] of Object.entries({ hello: 'met', yes: 'deal', no: 'refused', quiet: 'silent' })) {
      const log = [],
        seen = new Set();
      for (let n = 0; n < 6; n++) {
        log.push({ k, a: 'you', b: by });
        const line = atBench({ log }, by, kind);
        assert.ok(line.split(/\s+/).length <= 25, line);
        seen.add(line);
      }
      assert.equal(seen.size, 6);
    }
  }
});
