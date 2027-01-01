import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aimView, closeAims } from '../mates/aims.js';
import { AIMS, FRIENDS_RULES } from '../mates/plus.js';
import { hexRoll } from '../mates/table.js';
import { begin } from '../mates/tour.js';
import { view } from '../mates/view.js';
import { aimAdvice, aimResults, aimWords } from '../story/mates/aims.js';
import { name } from '../story/mates/words.js';

const start = shelf => begin({ seed: hexRoll('aim copy'), rules: FRIENDS_RULES, shelf, players: [{}, {}, {}] });

function ending(S, key) {
  S.aims = { p1: key === 'receipt' ? { key, target: 'p2' } : { key } };
  S.done = true;
  S.show = 6;
  S.end = { winner: 'p2', table: S.humans.map(id => ({ id })) };
  closeAims(S);
  const v = view(S, 'p1');
  return { aim: v.end.aims.p1, row: aimResults(v)[0], advice: aimAdvice(v, v.end.aims.p1) };
}

const match = (show, extra = {}) => ({ a: 'p1', b: 'p2', show, win: 'p2', winner: 'p2', title: true, stars: 3, ...extra });
const lie = show => ({ by: 'p1', show });

test('the pick page describes inclusive Over and Word requirements', () => {
  const v = view(start(0), 'p1');
  assert.equal(aimWords(v, { key: 'loudest' })[2], `An Over of ${AIMS.loudest} or more at the end`);
  assert.equal(aimWords(v, { key: 'clean' })[2], `A Word of ${AIMS.word} or more at the end, and not one lie`);
});

test('every missed aim has an explanation on both shelves, with the numbers from the tour', () => {
  for (const shelf of [0, 1]) {
    const check = (key, change, ...fragments) => {
      const S = start(shelf);
      change(S);
      const { aim, row } = ending(S, key);
      assert.equal(aim.done, false, key);
      assert.match(row.needed, /^It needed /);
      for (const fragment of fragments) assert.ok(row.line.includes(fragment), `${key}, shelf ${shelf}: ${row.line} lacks ${fragment}`);
    };
    check('loudest', S => { S.people.p1.over = 23; S.people.p2.over = 100; }, 'Over 23', start(shelf).people.p2.name);
    check('loudest', S => { for (const p of Object.values(S.people)) p.over = 42; }, 'Over 42', shelf ? 'most of anybody' : 'Nobody was louder');
    check('money', S => { S.people.p1.cash = 13; S.bills.p1 = []; }, '$13');
    check('money', S => { S.people.p1.cash = 99; S.bills.p1 = [{ n: 17 }]; }, '$99', '$17');
    check('money', S => { S.people.p1.cash = 20; S.bills.p1 = [{ n: 35 }]; }, '$20', '$35');
    check('clean', S => { S.people.p1.word = 30; }, 'Not one lie', 'Word 30');
    check('clean', S => { S.people.p1.word = 40; S.audit.lies = [lie(2), lie(4)]; }, 'Word 40', 'show 2');
    check('silver', S => { S.audit.lies = [lie(2)]; }, 'One lie');
    check('silver', () => {}, shelf ? 'Not one lie' : 'No lies at all');
    check('silver', S => { S.audit.lies = [lie(2), lie(3)]; S.guilty = ['p1']; }, '2 lies', 'guilty');
    check('friends', () => {}, shelf ? 'nobody on either side' : 'Three empty chairs');
    check('friends', S => { S.friends = { ox: 'p1' }; }, 'Ox', 'empty');
    check('friends', S => { S.friends = { ox: 'p1', vic: 'p1' }; }, 'Ox', 'Vic');
    check('receipt', S => { S.results = [match(2, { title: false }), match(5, { kind: 'rope' })]; },
      shelf ? 'never a night' : 'was never on the right end');
    check('receipt', S => { S.results = [match(2), match(4), match(5, { kind: 'rope' })]; }, shelf ? 'Show 4' : 'show 4');
    // Somebody else booked to win a three-way is still a night for it.
    check('receipt', S => { S.results = [match(4, { b: 'p3', c: 'p2', win: 'p3', winner: 'p3' })]; }, shelf ? 'Show 4' : 'show 4');
    check('house', () => {}, 'None of them');
    check('house', S => { S.results = [match(2, { stars: AIMS.stars }), match(4, { stars: AIMS.stars })]; }, 'Two of them');
    check('unseen', S => { S.unseen = { p1: ['belt', 'ref'] }; }, 'Two of the four', shelf ? 'The referee and the belt' : 'a trick and the cards');
    check('unseen', () => {}, 'None of the four');
  }
});

test('every completed aim still shows what it needed, and permanent aims lose their advice', () => {
  const done = {
    loudest: S => { S.people.p1.over = AIMS.loudest; },
    money: S => { S.people.p1.cash = AIMS.money; S.bills.p1 = []; },
    clean: S => { S.people.p1.word = AIMS.word; },
    silver: S => { S.audit.lies = Array.from({ length: AIMS.lies }, () => lie(2)); },
    friends: S => { S.friends = { ox: 'p1', vic: 'p1', silk: 'p1' }; },
    receipt: S => { S.results = [match(2, { winner: 'p1' })]; },
    house: S => { S.results = Array.from({ length: AIMS.matches }, (_, i) => match(i + 1, { stars: AIMS.stars })); },
    unseen: S => { S.unseen = { p1: ['trick', 'belt', 'cards', 'ref'] }; }
  };
  for (const shelf of [0, 1]) for (const [key, change] of Object.entries(done)) {
    const S = start(shelf);
    change(S);
    const { aim, row, advice } = ending(S, key);
    assert.equal(aim.done, true, key);
    assert.equal(row.title, 'A minor victory');
    assert.match(row.needed, /^It needed /);
    assert.ok(row.line.length, key);
    assert.equal(!advice, ['receipt', 'house', 'unseen'].includes(key));
  }
});

test('identical aims refer to the previous row and keep the explanations distinct', () => {
  for (const count of [2, 3]) {
    const S = start(0);
    const { aim } = ending(S, 'clean');
    const v = view(S, 'p3');
    v.end.aims = Object.fromEntries(S.humans.slice(0, count).map(id => [id, aim]));
    const rows = aimResults(v);
    assert.equal(rows.length, count);
    // The reason's the name of what they came for, so two people who want the same thing share it.
    assert.equal(new Set(rows.map(row => row.reason)).size, 1);
    for (const key of ['needed', 'line']) assert.equal(new Set(rows.map(row => row[key])).size, count, key);
    for (let i = 1; i < count; i++) assert.equal(rows[i].needed, `It needed the same as ${name(v, rows[i - 1].id)}’s.`);
  }
});

test('the receipt describes a different target separately, and it keeps a completed three-way', () => {
  const S = start(1);
  S.results = [match(4, { b: 'p3', c: 'p2', win: 'p3', winner: 'p1' })];
  const { aim } = ending(S, 'receipt');
  assert.equal(aim.done, true);
  const v = view(S, 'p1');
  v.end.aims.p2 = { key: 'receipt', target: 'p3', done: false };
  const [first, second] = aimResults(v);
  assert.ok(first.needed.includes(name(v, 'p2')));
  assert.ok(second.needed.includes(name(v, 'p3')));
  assert.equal(second.line, 'It’s still owing.');
});

test('changing a mate’s aim leaves everyone else’s own view and copy as they were', () => {
  const S = start(0);
  S.show = 2;
  S.aims = { p1: { key: 'unseen' }, p2: { key: 'clean' }, p3: { key: 'money' } };
  const before = view(S, 'p1');
  S.aims.p2 = { key: 'receipt', target: 'p1' };
  assert.deepEqual(view(S, 'p1'), before);
  assert.equal(aimAdvice(before, aimView(S, 'p1').aim), 'Still to do: the referee, a trick, the cards and the belt.');
});
