import test from 'node:test';
import assert from 'node:assert/strict';
import { bookCard } from '../mates/booker.js';
import { npcInstantAnswer } from '../mates/choices.js';
import { fakeStories } from '../mates/facts.js';
import { DEFAULT_PLAN, runMatch } from '../mates/match.js';
import { begin, close } from '../mates/tour.js';
import { hexRoll, rngOf } from '../mates/table.js';
import { view } from '../mates/view.js';

const roll = hexRoll('fix 3');
const setup = { seed: roll, players: [{}, {}, {}, {}] };
const bout = (a, b, title = false) => ({ a, b, win: a, lose: b, title, pos: title ? 4 : 1 });
const draft = (things = []) => ({ visit: 1, things });
const second = (replies, plan = DEFAULT_PLAN) => ({ visit: 2, plan, replies });

test('the booked winner needs a yes from the reply to give the finish away', () => {
  const start = begin(setup);
  start.card.bouts = [bout('p1', 'p2')];
  const next = close(start, { p2: draft([{ do: 'env', to: 'p1', ask: 'lie', give: { k: 'favour' } }]) }, roll);
  const [offer] = view(next, 'p1').incoming;
  const lie = { ...DEFAULT_PLAN, finish: 'lie' };
  assert.throws(() => close(next, { p1: second({ [offer.id]: 'no' }, lie) }, roll), /finish/);
  assert.equal(close(next, { p1: second({ [offer.id]: 'fake' }, lie) }, roll).lastShow.results[0].how, 'lie');
});

test('the leader cannot buy a dive from the computer champion from show four', () => {
  const start = begin(setup);
  start.show = 4;
  start.people.p1.nights = 1;
  start.people.p1.items.photo = 'vic';
  start.card.bouts = [bout('vic', 'p1', true)];
  const ask = { do: 'npc', who: 'vic', k: 'lie' };
  assert.equal(npcInstantAnswer(start, 'p1', ask).ok, false);
  assert.throws(() => close(start, { p1: draft([ask]) }, roll), /lie/);
  start.show = 3;
  assert.equal(npcInstantAnswer(start, 'p1', ask).ok, true);
});

test('an invented story that matches the truth is omitted from the lies', () => {
  const start = begin(setup);
  const fakes = fakeStories(start, 'p1', 'p2', 'p3');
  const picked = fakes.find(f => f.k === 'short' || f.k === 'hurt' || f.k === 'booker' || f.k === 'receipt');
  assert.ok(picked);
  const truthCase = structuredClone(start);
  const falseCase = structuredClone(start);
  if (picked.k === 'short') { truthCase.people.p3.cash = 5; falseCase.people.p3.cash = 80; }
  else if (picked.k === 'hurt') { truthCase.people.p3.body = 25; falseCase.people.p3.body = 90; }
  else if (picked.k === 'booker') { truthCase.people.p3.lastBooker = 0; falseCase.people.p3.lastBooker = -5; }
  else { truthCase.receipts.push({ by: 'p3', on: 'p2', why: 'stiff' }); falseCase.receipts = []; }
  const nextTrue = close(truthCase, { p1: { ...draft(), stir: { who: 'p2', about: 'p3', k: picked.k } } }, roll);
  const nextFalse = close(falseCase, { p1: { ...draft(), stir: { who: 'p2', about: 'p3', k: picked.k } } }, roll);
  assert.equal(view(nextTrue, 'p2').notices.find(n => n.k === 'stir').story, picked.k);
  const settledTrue = close(nextTrue, {}, roll);
  const settledFalse = close(nextFalse, {}, roll);
  assert.equal(settledTrue.audit.lies.length, 0);
  assert.equal(settledFalse.audit.lies[0].story, picked.k);
});

test('four seats get distinct names and faces from the available roster', () => {
  for (const face of ['you1', 'you4', 'you7', 'you8', 'you2']) {
    const start = begin({ ...setup, players: [{ name: 'Red', face }, {}, {}, {}] });
    assert.equal(new Set(start.humans.map(id => start.people[id].name)).size, 4);
    assert.equal(new Set(start.humans.map(id => start.people[id].face)).size, 4);
    assert.equal(start.people.p1.face, face);
  }
});

test('every match injury uses knees, back or neck', () => {
  const start = begin(setup);
  const parts = new Set();
  for (let i = 0; i < 500; i++) {
    const state = structuredClone(start);
    const work = { ...DEFAULT_PLAN, work: 'allout' };
    const r = runMatch(state, bout('p1', 'p2'), { p1: work, p2: work }, rngOf(roll, 'injury', i));
    for (const injury of r.injuries) parts.add(injury.part);
  }
  assert.deepEqual([...parts].sort(), ['back', 'knees', 'neck']);
});

test('a computer wrestler can answer a request to work a plan before the bell', () => {
  const start = begin(setup);
  start.card.bouts = [bout('p1', 'ox')];
  const ask = { do: 'npc', who: 'ox', k: 'work', val: 'easy' };
  let yes = 0, no = 0;
  for (let i = 0; i < 20; i++) {
    start.prevRoll = hexRoll(roll, 'work', i);
    const answer = npcInstantAnswer(start, 'p1', ask).ok;
    const turn = close(start, { p1: draft([ask]) }, roll);
    assert.equal(view(turn, 'p1').npcWork, answer ? 'easy' : null);
    if (answer) yes++;
    else no++;
  }
  assert.ok(yes && no);
});

test('a second loan is refused when the first uses the available money', () => {
  const start = begin(setup);
  start.people.p2.cash = 35;
  const loan = { do: 'env', ask: 'lend', to: 'p2', val: 30 };
  const next = close(start, { p1: draft([loan]), p3: draft([loan]) }, roll);
  const [a, b] = view(next, 'p2').incoming;
  assert.throws(() => close(next, { p2: second({ [a.id]: 'yes', [b.id]: 'yes' }) }, roll), /Invalid reply/);
  const settled = close(next, { p2: second({ [a.id]: 'yes', [b.id]: 'no' }) }, roll);
  assert.equal(settled.money.find(m => m.from === 'p1' && m.to === 'p2').n, 30);
  assert.ok(!settled.money.some(m => m.from === 'p3' && m.to === 'p2'));
});

test('the strongest booking reason can be a spotted dive or the lead', () => {
  const start = begin(setup);
  start.show = 4;
  start.champ = 'p1';
  start.diveChamp = 'p1';
  start.diveLier = 'p2';
  start.mustDefend = 'p1';
  let card = bookCard(start, rngOf(roll, 'reason'));
  assert.equal(card.why.challengerWhy, 'spotted');
  assert.equal(card.why.winnerWhy, 'spotted');
  start.diveChamp = null;
  start.mustDefend = null;
  start.people.p1.nights = 1;
  assert.ok(Array.from({ length: 20 }, (_, i) => bookCard(start, rngOf(roll, 'lead', i)))
    .some(c => c.why.winnerWhy === 'leader'));
});
