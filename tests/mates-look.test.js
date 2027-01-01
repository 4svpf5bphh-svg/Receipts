// The new look: the letters, the talking buttons, old pages, and answers in any order (spec/25-six-look.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { begin } from '../mates/tour.js';
import { hexRoll } from '../mates/table.js';
import { view } from '../mates/view.js';
import { canAsk, letterLines } from '../story/mates/look.js';
import { reckoning } from '../story/mates/words.js';
import { screenFor } from '../screens/mates/screen-save.js';
import { projectedPlan, reviseReply } from '../screens/mates/second-draft.js';

const players = [{ name: 'Red', face: 'you1', burden: 'ex' }, { bot: true }, { bot: true }];
const tour = () => begin({ seed: hexRoll('look'), players });
const none = { k: 'none' };

test('a letter reads the same on both phones, in the words of whoever wrote it', () => {
  const S = tour();
  S.court = { who: 'vic', by: 'silk', k: 'plan' };
  S.money.push({ from: 'p1', to: 'p2', n: 15 }, { from: 'p2', to: 'p1', n: 25 });
  for (const [from, to, owed] of [['p1', 'p2', 15], ['p2', 'p1', 25]]) {
    const cases = [['shot', null, 'Give me the next shot at the belt.'], ['lend', 20, 'Lend me $20.'],
      ['vote', 'not', 'Vote not guilty on Vic in court.'], ['ride', null, 'Share a car with me tonight.'],
      ['work', 'allout', 'Let’s work the match together. Go all out.'], ['repay', null, `Here’s the $${owed} I owe you.`]];
    for (const [ask, val, line] of cases) {
      const e = { from, to, ask, val, give: none };
      assert.deepEqual(letterLines(view(S, from), e), [line]);
      assert.deepEqual(letterLines(view(S, to), e), [line]);
    }
  }
});

test('a letter names the right opponent, the right accused and what is in the envelope', () => {
  const S = tour();
  const v = view(S, 'p1');
  v.card.bouts = [{ a: 'p1', b: 'p2', win: 'p1', lose: 'p2' }, { a: 'p3', b: 'ox', win: 'ox', lose: 'p3' }];
  v.court = { who: 'p1', by: 'ox' };
  const letter = (from, to, ask, val, give = none) => letterLines(v, { from, to, ask, val, give }).join(' ');
  assert.equal(letter('p1', 'p2', 'stay'), 'Stay down for me tonight, as booked.');
  assert.equal(letter('p2', 'p1', 'lie', null, { k: 'favour' }), 'Lie down for me tonight. I’d owe you one.');
  assert.equal(letter('p1', 'p3', 'kick', null, { k: 'cash', n: 20 }), 'Kick out on Ox tonight. There’s $20 in here.');
  assert.equal(letter('p3', 'p1', 'kick'), `Kick out on ${v.roster.p2.name} tonight.`);
  assert.equal(letter('p1', 'p2', 'vote', 'not'), 'Vote not guilty on me in court.');
  assert.equal(letter('p1', 'p2', 'favour', 'vote:not'), 'You owe me a favour. Vote not guilty on me in court.');
});

test('a talking button says everything that is behind it', () => {
  assert.equal(canAsk(['kick']), 'Ask them to kick out tonight.');
  assert.equal(canAsk(['lend', 'vote', 'repay']), 'Ask for a loan, ask for a vote in court or pay back what you owe.');
  assert.equal(canAsk(['ringside']), 'Ask them to look after you at ringside.');
  assert.doesNotMatch(canAsk(['stay', 'lie', 'kick', 'shot', 'lend', 'vote', 'repay', 'ride', 'work', 'favour', 'learn', 'borrow', 'hang']), /undefined/);
});

test('ringside letters have a request and three-way letters address the right wrestler', () => {
  const v = view(tour(), 'p1');
  v.card.bouts = [{ a: 'p1', b: 'p2', win: 'p1', lose: 'p2', title: true }];
  const letter = (from, to, ask) => letterLines(v, { from, to, ask, give: none }).join(' ');
  assert.ok(letter('p1', 'p3', 'ringside'));
  assert.notEqual(letter('p1', 'p3', 'ringside'), letter('p2', 'p3', 'ringside'));
  v.card.bouts[0].c = 'p3';
  assert.equal(letter('p3', 'p1', 'lie'), 'Lie down for me tonight.');
  assert.equal(letter('p2', 'p3', 'kick'), `Kick out on ${v.roster.p1.name} tonight.`);
  v.card.bouts = [{ a: 'p1', b: 'p2', win: 'p1', lose: 'p2', kind: 'rope' }];
  assert.equal(letter('p1', 'p2', 'kick'), 'Race me for the last corner.');
});

test('the new tour report groups repeated promises and keeps every show number', () => {
  const v = view(tour(), 'p1');
  const lie = { by: 'p2', to: 'p1', ask: 'work', val: 'crowd' };
  v.end = { lies: [2, 3, 5].map(show => ({ ...lie, show })), votes: [], bids: [], changes: [], stats: {} };
  const before = reckoning(v).lies;
  assert.equal(before.length, 3);
  v.rules = 2;
  assert.deepEqual(reckoning(v).lies, [`Shows 2, 3 and 5. ${before[0].slice('Show 2. '.length)}`]);
});

test('a page saved before the new look opens on the nearest one', () => {
  for (const page of ['work', 'rough', 'finish', 'cross', 'bed', 'ride', 'bill', 'review']) assert.equal(screenFor({ page }).page, 'second');
  for (const page of ['people', 'stir-target']) assert.equal(screenFor({ page }).page, 'first');
  assert.deepEqual(screenFor({ page: 'give', who: 'p2', group: 'money', ask: 'lend', val: 20 }), { page: 'write', who: 'p2', group: 'money', ask: 'lend', val: 20 });
  assert.equal(screenFor({ page: 'you', prev: { page: 'cross' } }).prev.page, 'second');
  for (const page of ['first', 'changed', 'reply', 'court', 'replay', 'board', 'ending']) assert.deepEqual(screenFor({ page }), { page });
});

test('changing one answer clears only what it makes impossible', () => {
  const v = view(tour(), 'p1');
  v.myBout = { a: 'p1', b: 'ox', win: 'ox', lose: 'p1' };
  v.finishOpts = ['booked', 'kick'];
  v.incoming = [{ id: 'a', from: 'p2', ask: 'kick', give: none }, { id: 'b', from: 'p3', ask: 'ride', give: none }];
  const draft = { visit: 2, replies: { a: 'no', b: 'no' }, vote: 'guilty', bed: 'bar', ride: null,
    plan: { work: 'easy', rough: 'stiff', finish: 'booked', cross: 'hit' } };
  const kick = reviseReply(v, draft, v.incoming[0], 'yes');
  assert.deepEqual(kick.plan, { work: 'easy', rough: 'stiff', cross: 'hit' });
  assert.equal(kick.ride, null);
  assert.equal(kick.vote, 'guilty');
  assert.equal(projectedPlan(v, kick).plan.finish, 'kick');
  const ride = reviseReply(v, draft, v.incoming[1], 'yes');
  assert.deepEqual(ride.plan, draft.plan);
  assert.equal('ride' in ride, false);
  assert.equal(projectedPlan(v, ride).ride, 'p3');
});
