// What's there so that it matters who you believe.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { after, pickers } from '../rules/after.js';
import { bills, court } from '../rules/court.js';
import { lines } from '../rules/deals.js';
import { bare, carry, inWork, newYear } from '../rules/endings.js';
import { newSeason, note, page, seatOf } from '../rules/state.js';
import { BIG, T } from '../rules/table.js';
import { door } from '../rules/tin.js';
import { options } from '../rules/match.js';
import { ring } from '../rules/week.js';
import { verdict } from '../story/lastpage.js';
import { fresh, Game } from '../solo/game.js';
import { news } from '../story/news.js';
import { recap } from '../story/recap.js';
import { columns, contradictions, wall } from '../story/wall.js';

function show(day, seed = 'apple') {
  const S = newSeason(seed);
  S.day = day;
  S.tonight = { day, matches: [{ top: true, w: 'you', l: 'vic' }], free: [], ref: 'colt', keys: 'ox', tin: 'birdie' };
  return S;
}
const mine = (S) => page(S, 'you');
const kinds = (S, id) => page(S, id).log.map((e) => e.k);

test('somebody on top can say that they’re short, and only whoever saw the money knows', () => {
  let seen = 0;
  for (let i = 0; i < 40; i++) {
    const make = (cash, cards) => {
      const S = show(BIG[0], 'short' + i);
      seatOf(S, 'you').cash = cash;
      door(S, cards);
      return S;
    };
    const lie = make(200, { you: { door: 'short' } }),
      real = make(0, {});
    assert.equal(seatOf(lie, 'you').door, BIG[0]);
    assert.equal(seatOf(lie, 'you').cash, 200);
    assert.equal(seatOf(lie, 'you').arrears, seatOf(real, 'you').arrears);
    assert.ok(lie.secret.some((e) => e.k === 'pretended') && !real.secret.some((e) => e.k === 'pretended'));
    assert.ok(!kinds(lie, 'you').includes('flush'), 'Nobody tells you that you were seen');
    for (const id of ['vic', 'silk', 'colt', 'birdie', 'ox', 'presidente']) {
      const got = kinds(lie, id);
      if (got.includes('flush')) seen++;
      assert.deepEqual(got.filter((k) => k !== 'flush'), kinds(real, id));
    }
  }
  assert.ok(seen > 5 && seen < 100, 'Seen ' + seen + ' times in 240');
});
test('you’re only asked at the door when you’re on top, it’s due and you’ve got it', () => {
  const at = (day, cash) => {
    const S = show(day);
    seatOf(S, 'you').cash = cash;
    return options(mine(S)).door;
  };
  assert.deepEqual(at(BIG[0], 100), ['pay', 'short']);
  assert.equal(at(BIG[0], 10), undefined);
  assert.equal(at(BIG[1], 100), undefined);
});
function last(people) {
  const S = show(T.last);
  for (const id in people) Object.assign(seatOf(S, id), people[id]);
  const g = after(S),
    { asks } = g.next().value;
  g.next(Object.fromEntries(Object.keys(asks).map((id) => [id, { who: id === 'you' ? ['ox', 'vic'] : ['you', 'colt'].filter((x) => x !== id) }])));
  newYear(S);
  return S;
}
test('if somebody you put down for the spring has signed, that’s your job gone as well', () => {
  const good = last({ silk: { signed: 2 } }),
    bad = last({ vic: { signed: 2 } });
  assert.deepEqual(seatOf(good, 'you').sheet, ['ox', 'vic']);
  assert.ok(!bare(good, seatOf(good, 'you')) && inWork(good, seatOf(good, 'you')));
  assert.ok(bare(bad, seatOf(bad, 'you')) && !inWork(bad, seatOf(bad, 'you')));
  assert.ok(inWork(bad, seatOf(bad, 'ox')), 'Ox didn’t put Vic down');
  assert.match(JSON.stringify(verdict({ ...bad, seats: bad.seats.map((p) => ({ ...p, marks: { up: false, paid: true, aim: false, level: 'defeat' } })) })), /counting on Vic/);
});
test('the first name you gave her is who you wrestle on the first night of the spring', () => {
  const S = last({ silk: { signed: 2 } }),
    next = carry(S);
  assert.equal(next.first, 'ox');
  for (let i = 0; i < 20; i++) {
    const nights = ring({ cast: next.cast, seed: 'spring' + i, carry: next });
    assert.ok(nights[1].some((m) => [m.w, m.l].sort().join() === 'ox,you'));
    for (const id of next.cast) assert.deepEqual([nights.flat().filter((m) => m?.w === id).length, nights.flat().filter((m) => m?.l === id).length], [1, 1]);
  }
});
function tried(guilty) {
  const S = show(5);
  S.next = null;
  seatOf(S, 'vic').cash = 50;
  seatOf(S, 'you').cash = 50;
  S.board.push({ id: 0, day: 8, a: 'vic', b: 'ox', top: true, state: 'up', from: 1 }, { id: 1, day: 9, a: 'silk', b: 'vic', top: true, state: 'up', from: 2 });
  const g = court(S, { you: { who: 'vic', charge: 'signed' } });
  let step = g.next();
  for (let n = 0; !step.done; n++) {
    assert.ok(n < 20);
    step = g.next(Object.fromEntries(Object.entries(step.value.asks).map(([id, q]) => [id, { jury: { guilty }, sentence: { what: 'fine' } }[q.ask] || {}])));
  }
  return S;
}
test('guilty of signing comes off every poster still to come, and whoever brought it up is first in the queue', () => {
  const S = tried(true);
  assert.deepEqual(S.board.map((x) => [x.a, x.b]), [['you', 'ox'], ['silk', 'you']]);
  assert.ok(S.board.every((x) => x.was === 'vic' && !x.from));
  assert.deepEqual(bills(S, 'vic', 'you', 'colt'), []);
});
test('getting it wrong in court costs whoever brought it up', () => {
  const S = tried(false);
  assert.deepEqual([seatOf(S, 'you').cash, seatOf(S, 'vic').cash], [50 - T.court.fine, 50 + T.court.fine]);
  assert.deepEqual(S.board.map((x) => [x.a, x.b]), [['vic', 'ox'], ['silk', 'vic']]);
});
test('whoever wins on tag night chooses the next referee', () => {
  const S = show(7);
  S.next = { day: 8, matches: [{ top: true, w: 'vic', l: 'ox' }], free: [] };
  S.nights.push({ day: 7, results: [{ kind: 'tag', win: 'silk' }, { kind: 'tag', win: 'colt' }] });
  assert.deepEqual(pickers(S), ['silk', 'colt']);
  S.nights = [];
  assert.deepEqual(pickers(S), ['vic', 'ox']);
});
test('you can both say that you’ll go big, but only if you’re in the ring together', () => {
  const S = show(5);
  assert.ok(lines(mine(S), 'you', 'vic').includes('wild') && lines(mine(S), 'vic', 'you').includes('wild'));
  assert.ok(!lines(mine(S), 'you', 'ox').includes('wild'));
});
test('whoever took what the man in the alley sells owes him in the spring', () => {
  const S = last({ you: { alley: 9, burden: 'family' } }),
    c = carry(S);
  assert.equal(c.burden.you, 'pills');
  assert.ok(c.debt.you >= T.book);
});
test('what’s written down about everybody is only what you were told, and two stories show up as two', () => {
  const S = show(6);
  note(S, ['you'], 'claim', { by: 'vic', to: 'you', c: { k: 'night', who: 'vic', v: 6 } });
  note(S, ['ox'], 'claim', { by: 'silk', to: 'ox', c: { k: 'night', who: 'silk', v: 8 } });
  let row = (id) => wall(mine(S)).find((r) => r.id === id);
  assert.equal(row('vic').said[6], 'you');
  assert.ok(!row('vic').two && !Object.keys(row('silk').said).length);
  note(S, ['you'], 'heard', { by: 'vic', to: 'ox', c: { k: 'night', who: 'vic', v: 9 } });
  assert.ok(row('vic').two && row('vic').said[9] === 'other');
  assert.match(contradictions(mine(S))[0], /^Vic told/);
  S.fell.push({ day: 4, why: 'door', who: ['ox'] });
  assert.deepEqual(columns(mine(S)).map((c) => c.state), ['fell', '', '', '', '']);
  assert.doesNotMatch(JSON.stringify(recap(mine(S))), /undefined|NaN/);
  S.board.push({ id: 0, day: 6, a: 'you', b: 'ox', from: 1, state: 'up' }, { id: 1, day: 9, a: 'you', b: 'colt', from: 2, state: 'up' });
  S.nights.push({ day: 6, results: [] });
  const owed = JSON.stringify(recap(mine(S)));
  assert.ok(/Colt owes you/.test(owed) && !/Ox owes you/.test(owed), 'Nobody owes you for a night that has gone');
});
test('three people with the same bit of news come and tell you together', () => {
  const S = show(5);
  for (const by of ['ox', 'colt', 'birdie']) note(S, ['you'], 'claim', { by, to: 'you', c: { k: 'night', who: 'silk', v: 8 } });
  const told = news(mine(S), mine(S).log).filter((x) => /find you/.test(JSON.stringify(x)));
  assert.equal(told.length, 1);
  assert.equal(told[0].mugs?.length, 3);
  assert.match(told[0].lines[0], /^They all tell you/);
});
test('a save from before the rules changed isn’t opened as if it hadn’t', () => {
  assert.equal(fresh('apple', {}).v, 4);
  assert.ok(new Game(fresh('apple', { you: { aim: 'draw', burden: 'family', print: {} } })).questions.length);
});
