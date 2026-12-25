// Whole seasons, with anybody in any seat, answering in any order, or not turning up.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BIG, T } from '../rules/table.js';
import { brain } from '../seats/brain.js';
import { standin } from '../seats/standin.js';
import { replay, Table } from '../table/table.js';
import { table, wild } from './helpers.js';

const state = (t) => JSON.stringify([t.S.seats, t.S.log, t.S.secret, t.S.fell, t.S.nights]);
// People who aren't computers, answering whatever is in front of them. turn decides who goes first when it can't matter.
function people(seed, seats, turn = (list) => list[0], each = () => {}) {
  const t = new Table({ seed, people: seats, brain: wild(), standin: wild('stand') }),
    times = {};
  // Whoever has been told no tries something else, and that has to depend only on what they've done themselves.
  const mind = (pg, q) => wild('person' + (times[pg.id] = (times[pg.id] || 0) + 1))(pg, q);
  for (let n = 0; !t.over; n++) {
    assert.ok(n < 6000, seed + ' never finished');
    each(t, n);
    const all = t.waiting(),
      id = t.stage.mode === 'open' ? all[0] : turn(all);
    if (!id) continue;
    const [q] = t.questions(id);
    assert.ok(t.answer(id, q.id, mind(t.page(id), q)));
  }
  return t;
}
test('a hundred seasons of people doing anything they like all finish, and the sums are right', () => {
  const ends = {};
  // Seven people doing anything they like hardly ever get as far as the last night, so in half of these five of them know what they're doing.
  const some = (pg, q) => (['you', 'colt'].includes(pg.id) ? wild() : brain)(pg, q);
  for (let i = 0; i < 100; i++) {
    const { S, over } = table('any' + i, i % 2 ? { brain: some } : {});
    assert.ok(over);
    ends[S.end] = (ends[S.end] || 0) + 1;
    for (const p of S.seats) for (const k of ['cash', 'arrears', 'slate', 'tinDebt', 'over', 'word']) assert.ok(Number.isInteger(p[k]) && p[k] >= 0, `any${i}: ${p.id} has ${p[k]} ${k}`);
    assert.ok(S.tin >= 0 && S.lid >= 0 && S.bank >= 0);
    assert.equal(S.end === 'folded', S.fell.length >= T.fold);
    assert.ok(S.fell.every((f) => BIG.includes(f.day)));
  }
  assert.ok(ends.over > 5 && ends.folded > 5, JSON.stringify(ends));
});
test('it makes no difference who answers first when everybody answers at once', () => {
  for (const seed of ['order1', 'order2', 'order3']) assert.equal(state(people(seed, ['you', 'vic', 'birdie'])), state(people(seed, ['you', 'vic', 'birdie'], (list) => list.at(-1))));
});
test('any seat can be a person, and all seven at once', () => {
  assert.ok(people('seven', ['you', 'vic', 'silk', 'colt', 'birdie', 'ox', 'presidente']).over);
  assert.ok(people('noyou', ['ox']).over);
});
test('the same answers always give the same season', () => {
  const t = people('again', ['you', 'silk']);
  assert.equal(state(replay({ seed: 'again', people: ['you', 'silk'], brain: wild(), standin: wild('stand') }, t.moves)), state(t));
});
test('somebody who stops turning up is looked after, and can come back', () => {
  const t = people('away', ['you', 'colt'], undefined, (t, n) => {
    if (n === 40) t.leave('colt');
    if (n === 70) t.back('colt');
    if (n === 100) t.leave('you');
    if (n === 101) t.back('you');
  });
  assert.ok(t.over);
  // Nobody comes back at all.
  const gone = new Table({ seed: 'away2', people: ['you', 'colt'], brain, standin });
  gone.leave('you');
  gone.leave('colt');
  assert.ok(gone.over);
});
test('the computer plays whole seasons that end in more than one way', () => {
  const levels = new Set();
  for (let i = 0; i < 6; i++) {
    const t = new Table({ seed: 'brains' + i, brain, standin });
    assert.ok(t.over);
    for (const p of t.S.seats) levels.add(p.marks.level);
  }
  assert.ok(levels.size >= 3);
});
